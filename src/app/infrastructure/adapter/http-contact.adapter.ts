import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContactServicePort } from '../../domain/service/contact-service.port';
import { Contact, ContactRequest, FinancialHistoryItem } from '../../domain/model/contact.model';
import { environment } from '../../../environments/environment';

@Injectable()
export class HttpContactAdapter extends ContactServicePort {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/contacts`;

  getContacts(search?: string, activeOnly?: boolean): Observable<Contact[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (activeOnly) params = params.set('activeOnly', 'true');
    return this.http.get<Contact[]>(this.baseUrl, { params });
  }

  getContactById(id: string): Observable<Contact> {
    return this.http.get<Contact>(`${this.baseUrl}/${id}`);
  }

  createContact(request: ContactRequest): Observable<Contact> {
    return this.http.post<Contact>(this.baseUrl, request);
  }

  updateContact(id: string, request: ContactRequest): Observable<Contact> {
    return this.http.put<Contact>(`${this.baseUrl}/${id}`, request);
  }

  toggleStatus(id: string, active: boolean): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${id}/status`, { active });
  }

  getFinancialHistory(contactId: string): Observable<FinancialHistoryItem[]> {
    return this.http.get<FinancialHistoryItem[]>(`${this.baseUrl}/${contactId}/financial-history`);
  }
}
