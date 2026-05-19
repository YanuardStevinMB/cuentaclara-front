# 03 - Implementación Frontend (*impl frontend)

## REGLA: Leer ANTES de implementar cualquier código frontend.
## DEPENDENCIA: Leer también `01-clean-code-solid.md`
## FUENTE COMPLETA: `refactor/promt-angular.md`

---

## Contexto del Proyecto

- **Framework:** Angular v20 (Signals, Zoneless, Control Flow)
- **Styles:** Tailwind CSS v4 (Configuración Corporativa)
- **Architecture:** Hexagonal estricta (Ports & Adapters) + Atomic Design
- **Language:** **100% INGLÉS** (Variables, Comments, Commits, File names)
- **I18n Strategy:** `ngx-translate` para mapeo de códigos de error
- **Testing:** Jasmine/Karma (o Jest). Target Coverage: 85%

---

## Atomic Design (MANDATORY PATTERN)

> **THE LAW:** Todo componente frontend DEBE clasificarse dentro de un nivel de Atomic Design.
> No se permite crear componentes "sueltos" fuera de esta jerarquía.

### Principios Fundamentales

1. **Atoms** → Elementos UI indivisibles. No contienen lógica de negocio. Cero dependencias de dominio.
2. **Molecules** → Combinación de Atoms. Pueden tener estado local mínimo (signals). Sin inyección de UseCases.
3. **Organisms** → Combinación de Molecules/Atoms. Pueden recibir datos vía `@Input()` / `input()`. Sin inyección directa de UseCases.
4. **Templates** → Layouts de página. Definen estructura visual. Sin lógica de negocio.
5. **Pages** → **Smart Components**. ÚNICO nivel que inyecta Presenters o UseCases. Orquestan datos y delegan renderizado a niveles inferiores.

### Reglas de Dependencia entre Niveles

```
Pages → pueden usar → Organisms, Molecules, Atoms
Organisms → pueden usar → Molecules, Atoms
Molecules → pueden usar → Atoms
Atoms → NO dependen de nada (solo Angular primitives + Tailwind)
```

**PROHIBIDO:**
- Un Atom que importa un Organism → 🔴 VIOLACIÓN
- Una Molecule que inyecta un UseCase → 🔴 VIOLACIÓN
- Un Organism que importa de `@infrastructure/` → 🔴 VIOLACIÓN
- Un componente sin clasificación Atomic Design → 🔴 VIOLACIÓN

### Regla de Decisión: ¿Dónde va mi componente?

```
¿Es un elemento UI básico sin hijos? → Atom (shared/atoms/)
¿Combina 2+ Atoms con estado mínimo? → Molecule (shared/molecules/ o {feature}/molecules/)
¿Combina Molecules con inputs/outputs? → Organism ({feature}/organisms/)
¿Define layout sin lógica? → Template ({feature}/templates/)
¿Orquesta datos y delega renderizado? → Page ({feature}/pages/)
```

---

## Arquitectura: Atomic Design + Hexagonal

### Estructura de Carpetas (THE LAW)

```
domain/
  ├── model/        → Entidades puras y Value Objects
  ├── service/      → Interfaces (Ports) con JSDoc. Sin imports de Angular
  └── usecases/     → Orquestadores de lógica. Dependen SOLO de domain/service

infrastructure/
  ├── adapter/      → Implementaciones directas de Ports
  └── helpers/      → Soporte de lógica compleja (ej: ErrorMapperHelper)

presentation/
  ├── shared/       → Componentes UI GENÉRICOS (atoms, molecules reutilizables), Utils, Pipes
  └── {feature}/
      ├── molecules/   → Componentes UI locales
      ├── pages/       → Smart components/Views
      ├── presenter/   → Lógica de presentación (si >300 líneas)
      └── routes/      → Definiciones de lazy loading (carpeta o archivo único)

testing/
  └── builders/     → Data Builders (Pattern), Spies, Utils
```

### Atomic Design Mapping

| Nivel | Ubicación | Ejemplo |
|-------|-----------|---------|
| Atoms | `shared/atoms/` | Buttons, Inputs, Labels |
| Molecules | `shared/molecules/` o `{feature}/molecules/` | Cards, SearchBoxes |
| Organisms | `{feature}/organisms/` | Headers, Forms complejos |
| Templates | `{feature}/templates/` | Layouts de página |
| Pages | `{feature}/pages/` | Smart components |
### Atomic Design dentro de Pages (Sub-estructura local)

> **REGLA:** Un componente de tipo **Page** puede tener su propia distribución Atomic Design interna.
> Si una Page contiene sub-componentes que solo le pertenecen a ella, se crean carpetas
> `molecules/`, `organisms/`, etc. **dentro** de la carpeta de esa Page.

**Estructura permitida:**
```
presentation/{feature}/pages/{page-name}/
  ├── {page-name}.component.ts
  ├── {page-name}.component.html
  ├── {page-name}.component.scss
  ├── config/          → Configuración local (columnas, opciones)
  ├── state/           → State service local
  ├── types/           → Tipos e interfaces locales
  ├── molecules/       → Moléculas propias de esta Page
  │   └── exam-detail-card/
  └── organisms/       → Organismos propios de esta Page
      └── exam-results-form/
```

**Regla de decisión:**
- Si el sub-componente solo se usa dentro de esa Page → **crear dentro de la Page**
- Si el sub-componente se reutiliza en otro feature → **mover a `{feature}/molecules/` o `shared/`**
---

## Cadena de Inyección de Dependencias (CRITICAL RULE)

> **THE LAW:** La cadena de dependencias sigue un flujo unidireccional estricto.
> Cada capa solo puede inyectar la capa inmediata inferior.

### Flujo Obligatorio de Inyección

```
Component (Page) → Presenter → UseCase → Port (Service en domain/) → Adapter (infrastructure/)
```

| Capa | Inyecta | NUNCA inyecta |
|------|---------|---------------|
| **Component (Page)** | `Presenter` | UseCase, Port, Adapter |
| **Presenter** | `UseCase` | Port, Adapter, HttpClient |
| **UseCase** | `Port` (Service abstracto en `domain/service/`) | Adapter, HttpClient |
| **Adapter** | Implementa el `Port` (`extends AbstractPort`) | — |

### Ejemplo Correcto

```typescript
// domain/service/feature-query.port.ts
export abstract class FeatureQueryPort {
  abstract getData(id: string): Observable<Data>;
}

// domain/usecases/feature.usecase.ts
@Injectable()
export class FeatureUseCase {
  private readonly queryPort = inject(FeatureQueryPort);     // ✅ UseCase → Port
  getData(id: string): Observable<Data> { ... }
}

// presentation/feature/presenter/feature.presenter.ts
@Injectable()
export class FeaturePresenter {
  private readonly useCase = inject(FeatureUseCase);          // ✅ Presenter → UseCase
  // NUNCA: private readonly port = inject(FeatureQueryPort); // ❌ VIOLACIÓN
}

// infrastructure/adapter/http-feature-query.adapter.ts
@Injectable()
export class HttpFeatureQueryAdapter extends FeatureQueryPort { // ✅ Adapter implementa Port
  getData(id: string): Observable<Data> { return this.http.get(...); }
}
```

### Violaciones de la Cadena de Inyección

- `Presenter` que inyecta un `Port` directamente → 🔴 **VIOLACIÓN** (debe inyectar `UseCase`)
- `Component` que inyecta un `UseCase` directamente → 🔴 **VIOLACIÓN** (debe inyectar `Presenter` si >300 líneas)
- `Presenter` que inyecta un `Adapter` concreto → 🔴 **VIOLACIÓN**

---

## Desacoplamiento Presentation-Infrastructure (CRITICAL RULE)

> **THE LAW:** La capa de Presentación **NUNCA** debe depender de implementaciones concretas de Infraestructura. Solo puede comunicarse mediante **Presenters**, **UseCases** o **Domain Models**.

### Regla de Verificación - Si en `presentation/` encuentras:

- `import { ... } from '@infra-services/...'` → 🔴 **VIOLACIÓN**
- `import { ... } from '@infra-shared/...'` → 🔴 **VIOLACIÓN**
- `import { ... } from '@infrastructure/...'` → 🔴 **VIOLACIÓN**
- `import { HttpClient } from '@angular/common/http'` → 🔴 **VIOLACIÓN**
- `inject(ConcreteService)` donde `ConcreteService` es de infra → 🔴 **VIOLACIÓN**
- `inject(SomePort)` en un Presenter (sin pasar por UseCase) → 🔴 **VIOLACIÓN**

### Imports Permitidos en Presentation

- `@model/...` (Domain models)
- `./presenter/...` (Local presenters)
- `./state/...` (Local state services)
- `@view/shared/...` (Shared UI)
- `@helpers/...` (Utilities)
- `@usecases/...` (Domain use cases)

### Solución para componentes complejos

- >300 líneas o lógica de negocio significativa → crear **Presenter** que inyecte el **Port** (abstracción)
- Componentes simples → inyectar directamente el **UseCase** del dominio
- **Excepción:** `.spec.ts` pueden importar de infra para mocking

---

## Flujo de Capas — Layer Chain (CRITICAL RULE)

> **THE LAW:** Las capas del frontend siguen un flujo **unidireccional estricto**.
> Cada capa SOLO puede comunicarse con la capa inmediatamente siguiente.
> Saltarse capas o invertir la dirección es una **VIOLACIÓN ARQUITECTÓNICA**.

### Cadena Obligatoria

```
Component → Presenter → UseCase → Port → Adapter
    (UI)      (Lógica      (Dominio)  (Abstracción)  (Implementación)
            presentación)
```

### Responsabilidades por Capa

| Capa | Ubicación | Responsabilidad | Depende de |
|------|-----------|-----------------|------------|
| **Component** | `presentation/{feature}/pages/` | Renderizado UI, delegación de eventos | Presenter (o UseCase si <300 líneas) |
| **Presenter** | `presentation/{feature}/presenter/` | Lógica de presentación, transformación de datos para la vista, estado de UI | UseCase |
| **UseCase** | `domain/usecases/` | Orquestación de lógica de negocio | Port (interfaces en `domain/service/`) |
| **Port** | `domain/service/` | Interfaz/Contrato abstracto (sin implementación) | Nada (es la abstracción pura) |
| **Adapter** | `infrastructure/adapter/` | Implementación concreta del Port (HTTP, Storage, etc.) | Port (implementa la interfaz) |

### Reglas de Validación del Flujo

**✅ PERMITIDO:**
```typescript
// Component → Presenter
class MyPageComponent {
  private readonly presenter = inject(MyPresenter);
}

// Presenter → UseCase
class MyPresenter {
  private readonly useCase = inject(MyUseCase);
}

// UseCase → Port (abstracción)
class MyUseCase {
  private readonly port = inject(MyServicePort);
}

// Adapter implementa Port
class MyAdapter implements MyServicePort { ... }
```

**🔴 PROHIBIDO (Salto de capas):**
```typescript
// Component → UseCase directamente (SOLO permitido si Component < 300 líneas y no necesita Presenter)
// Component → Port → 🔴 VIOLACIÓN (Component no debe conocer Ports)
// Component → Adapter → 🔴 VIOLACIÓN GRAVE
// Presenter → Adapter → 🔴 VIOLACIÓN (debe pasar por UseCase → Port)
// UseCase → Adapter → 🔴 VIOLACIÓN (debe usar el Port/interfaz, no la implementación)
```

**🔴 PROHIBIDO (Inversión de flujo):**
```typescript
// Adapter → UseCase → 🔴 VIOLACIÓN
// UseCase → Presenter → 🔴 VIOLACIÓN
// Presenter → Component → 🔴 VIOLACIÓN
```

### Excepción Controlada: Component sin Presenter

> Cuando un **Component Page** tiene **menos de 300 líneas** y lógica simple,
> puede inyectar directamente el **UseCase** sin pasar por un Presenter.
> El flujo simplificado queda:
> ```
> Component → UseCase → Port → Adapter
> ```
> Esta es la **ÚNICA** excepción permitida al flujo completo.

### Checklist de Verificación de Capas

- [ ] ¿El Component solo inyecta Presenter (o UseCase si <300 líneas)?
- [ ] ¿El Presenter solo inyecta UseCases?
- [ ] ¿El UseCase solo depende de Ports (interfaces en `domain/service/`)?
- [ ] ¿El Adapter implementa un Port y NO es inyectado directamente por capas superiores?
- [ ] ¿Ninguna capa salta a una capa no-adyacente?
- [ ] ¿El flujo de dependencias es siempre hacia abajo (nunca hacia arriba)?

---

## Estrategia de Errores & I18N

### Textos visibles al usuario (MANDATORY i18n)

> **REGLA CRÍTICA:** Cualquier texto que se muestre al usuario en pantalla y que NO provenga del backend
> (títulos, cabeceras, etiquetas de botones, placeholders, mensajes de tabla vacía, tooltips,
> subtítulos descriptivos) **DEBE** estar en i18n usando `ngx-translate`.
>
> **NUNCA** hardcodear strings en español directamente en templates o componentes.

**Flujo obligatorio:**
1. Agregar la clave de traducción en los archivos JSON de i18n (`assets/i18n/es.json`)
2. En el template usar el pipe `translate`: `{{ 'feature.section.key' | translate }}`
3. En el componente TS usar `NgxTranslatorService.get('feature.section.key')` o `AppTranslationService.get('feature.section.key')`

**Convención de claves:**
```
{feature}.{section}.{element}
```

**Ejemplo:**
```json
{
  "resultValidation": {
    "list": {
      "title": "Exámenes asignados para análisis",
      "subtitle": "Consulta, filtra y gestiona los exámenes que tienes asignados.",
      "noData": "No hay exámenes asignados para análisis",
      "clearSelection": "Limpiar selección"
    }
  }
}
```

**Excepciones (NO requieren i18n):**
- Datos provenientes del backend (nombres de pacientes, códigos, etc.)
- Valores numéricos renderizados
- Contenido dinámico ya traducido por el backend

### The Flow

```
Backend Error (String Code) → Interceptor → Translation Key → Toast (automático)
```

### Interceptor (`infrastructure/adapter/error-interceptor.service.ts`)

- Captura todos los `HttpErrorResponse` automáticamente
- Mapea el `CODE` del Backend a translation key usando `ngx-translate`
- Muestra Toast notification automáticamente
- **No se necesita ErrorMapperHelper adicional**

### Componentes (`presentation/`)

- **EVITAR:** Importar `HttpErrorResponse` para manejar/mostrar errores
- **PERMITIDO:** Capturar errores para resetear estado local (`isLoading.set(false)`)
- **PERMITIDO:** Capturar errores para lógica de negocio específica
- **⚠️ Warning:** Mensajes hardcodeados en toasts → marcar como mejora potencial para i18n

### Adapters (`infrastructure/adapter/`)

- Dejar que los errores HTTP se propaguen al interceptor
- Solo capturar errores cuando se necesita transformación específica

---

## Gobernanza de 'Shared' & Duplicidad

- Si un Pipe/Directive/Component contiene palabras de negocio → **MANTENER LOCAL**
- Si es genérico ("DateFormat", "Card") → **MOVER A SHARED**
- Si un nuevo componente es >80% similar a uno existente en `shared/` → **MARCARLO**
- **SIEMPRE** preguntar antes de asumir que es duplicado

---

## Lenguaje & Naming Conventions (Zero Tolerance)

| Elemento | Convención | Ejemplo |
|----------|-----------|---------|
| Lenguaje del código | **100% INGLÉS** | Rechazar: `obtenerDatos`, `mensajeError` |
| Archivos | `kebab-case` | `user-profile.component.ts` |
| Clases | `PascalCase` | `UserProfileComponent` |
| Sufijos | Enforce | `...Adapter`, `...UseCase`, `...Component`, `...Builder`, `...Helper` |

---

## Modern Angular & Performance

### Signals

- Usar `computed()` para estado derivado
- Evitar `effect()` a menos que sea estrictamente necesario para side effects (DOM/Logging)

### Control Flow

```html
<!-- ✅ CORRECTO -->
@if (condition) {
  <div>content</div>
}

@for (item of items; track item.id) {
  <div>{{ item.name }}</div>
}

<!-- ❌ PROHIBIDO -->
<div *ngIf="condition">content</div>
<div *ngFor="let item of items">{{ item.name }}</div>
```

### Injection

```typescript
// ✅ CORRECTO
private readonly service = inject(Service);

// ❌ PROHIBIDO
constructor(private service: Service) { }
```

---

## Tailwind CSS v4 & Accesibilidad

- **Design System:** Priorizar Tokens (`text-brand-primary`) sobre valores arbitrarios (`text-[#123]`)
- **Semantics:** Usar `<button>` para acciones, `<a>` para links
- **A11y:** Elementos interactivos con iconos deben tener `aria-label`

---

## TypeScript Code Quality

| Regla | Detalle |
|-------|---------|
| If Statements | SIEMPRE usar llaves `{}` |
| Union Types | >3 elementos → extraer a type alias |
| `any` | NUNCA usar. Usar `unknown` + type guards |
| Parámetros de tipo por defecto | No especificar cuando son el valor por defecto |
| Type Assertions redundantes | Eliminar casts innecesarios |
| Imports sin usar | Nunca dejar. Organizar por categorías |
| Validators | Usar arrow functions o arrays sin spread |

---

## Presenters (Cuándo Usarlos)

| Condición | Acción |
|-----------|--------|
| Componente Page < 300 líneas | NO necesita Presenter |
| Componente Page > 300 líneas | **OBLIGATORIO** crear Presenter |
| Lógica de presentación compleja | Extraer a Presenter |

### Estructura del Presenter

> **REGLA CRÍTICA:** El Presenter inyecta **UseCases**, NUNCA Ports (Services del dominio) directamente.
> El Port se inyecta dentro del UseCase. Si no hay lógica de negocio, igual debe existir el UseCase como pasarela.

```typescript
// ✅ CORRECTO: Presenter → UseCase
@Injectable()
export class FeaturePresenter {
  private readonly useCase = inject(FeatureUseCase);
  
  readonly data = signal<Data[]>([]);
  readonly filteredData = computed(() => this.data().filter(...));
  
  handleAction(): void { ... }
}

// ❌ INCORRECTO: Presenter → Port (salta UseCase)
@Injectable()
export class FeaturePresenter {
  private readonly queryPort = inject(FeatureQueryPort); // ❌ VIOLACIÓN
}
```

---

## Value Objects (Domain)

Deben tener:
- Validación en constructor (fail fast)
- Inmutabilidad (`readonly`)
- Método `equals()` con llaves en guard clauses
- Método `toString()`

---

## Reglas Adicionales de Código Limpio

| Regla | Detalle |
|-------|---------|
| Logging & PII | Nunca registrar datos personales |
| Mensajes de Error | Nunca retornar mensajes técnicos al usuario |
| Complejidad Cognitiva | Máximo 15 por método |
| Duplicación | Máximo 2% → crear utility classes |
| Constantes | Si literal se repite 3+ veces → constante |
| Longitud de Métodos | Máximo 50 líneas |
| Longitud de Componentes | Máximo 500 líneas → extraer presenter/subcomponentes |

---

## Reglas Estrictas Frontend (Resumen)

| Regla | Estado |
|-------|--------|
| 100% INGLÉS en código | ✅ OBLIGATORIO |
| Atomic Design: clasificar TODO componente en un nivel | ✅ OBLIGATORIO |
| Layer Chain: Component → Presenter → UseCase → Port → Adapter | ✅ OBLIGATORIO |
| Solo Pages inyectan Presenters/UseCases | ✅ OBLIGATORIO |
| Atoms/Molecules sin dependencias de dominio | ✅ OBLIGATORIO |
| Signals: usar `computed()` | ✅ OBLIGATORIO |
| Control Flow: `@if`, `@for` | ✅ OBLIGATORIO |
| Injection: `inject(Service)` | ✅ OBLIGATORIO |
| Tailwind CSS v4 con tokens | ✅ OBLIGATORIO |
| i18n (`ngx-translate`) para todo texto UI | ✅ OBLIGATORIO |
| Atomic Design local dentro de Pages | ✅ OBLIGATORIO |
| Testing con Data Builders | ✅ OBLIGATORIO |
| Cobertura mínima 85% | ✅ OBLIGATORIO |
| `*ngIf`, `*ngFor` | ❌ PROHIBIDO |
| Creacion de index.ts | ❌ PROHIBIDO |
| Constructor injection | ❌ PROHIBIDO |
| Saltar capas (Component → Adapter) | ❌ PROHIBIDO |
| Invertir flujo de dependencias | ❌ PROHIBIDO |
| Molecule/Organism inyectando UseCase | ❌ PROHIBIDO |
| Importar de `@infra-services/` en presentation | ❌ PROHIBIDO |
| Importar `HttpClient` en presentation | ❌ PROHIBIDO |
| Componentes > 500 líneas | ❌ PROHIBIDO |
| Métodos > 50 líneas | ❌ PROHIBIDO |
| `any` en TypeScript | ❌ PROHIBIDO |
| `console.log()` | ❌ PROHIBIDO |

---

## Instrucciones de Salida (Audit Report)

Cuando analices código frontend, genera reporte con:

> **📊 DIAGNÓSTICO GENERAL:** [🟢 Óptimo / 🟡 Mejorable / 🔴 Crítico]
> 
> **🎯 SCORE DE SALUD:** [0-100] / 100
> - Arquitectura & Desacoplamiento: [0-25] pts
> - Naming & Language: [0-15] pts
> - Error Handling: [0-15] pts
> - Reusabilidad: [0-15] pts
> - Tailwind & A11y: [0-15] pts
> - Testing: [0-15] pts

---

## Uso del Comando

```
*impl frontend <descripción de la tarea>
```

### Protocolo de Implementación

1. Leer `01-clean-code-solid.md`
2. Leer este archivo (`03-impl-frontend.md`)
3. Consultar `refactor/promt-angular.md` si necesitas más detalle
4. Identificar nivel Atomic Design del componente (Atom/Molecule/Organism/Template/Page)
5. Determinar feature y ubicación correcta según nivel Atomic Design
6. Verificar que el Layer Chain se respeta: Component → Presenter → UseCase → Port → Adapter
7. Implementar con Signals, `inject()`, nuevo control flow
8. Validar desacoplamiento de capas (ninguna capa salta a una no-adyacente)
9. Verificar que no hay importaciones prohibidas
10. Confirmar que solo Pages inyectan Presenters/UseCases
