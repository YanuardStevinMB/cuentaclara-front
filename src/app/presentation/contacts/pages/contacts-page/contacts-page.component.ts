import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactServicePort } from '../../../../domain/service/contact-service.port';
import { Contact, ContactRequest, FinancialHistoryItem } from '../../../../domain/model/contact.model';

@Component({
  selector: 'app-contacts-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contacts-page.component.html',
})
export class ContactsPageComponent implements OnInit {
  private readonly contactService = inject(ContactServicePort);

  contacts = signal<Contact[]>([]);
  searchQuery = signal('');
  showActiveOnly = signal(false);

  // UI state
  showModal = signal(false);
  editingContact = signal<Contact | null>(null);
  isLoading = signal(false);
  showDetail = signal(false);
  selectedContact = signal<Contact | null>(null);
  financialHistory = signal<FinancialHistoryItem[]>([]);

  // Form
  form = signal<ContactRequest>({
    fullName: '',
    phone: '',
    email: '',
    notes: '',
  });

  filteredContacts = computed(() => {
    const query = this.searchQuery().toLowerCase();
    const contacts = this.contacts() || [];
    if (!query) return contacts;
    return contacts.filter(
      (c) =>
        c.fullName.toLowerCase().includes(query) ||
        c.phone?.toLowerCase().includes(query) ||
        c.email?.toLowerCase().includes(query)
    );
  });

  activeCount = computed(() => (this.contacts() || []).filter((c) => c.active).length);
  totalCount = computed(() => (this.contacts() || []).length);

  ngOnInit(): void {
    this.loadContacts();
  }

  loadContacts(): void {
    this.isLoading.set(true);
    this.contactService.getContacts(undefined, this.showActiveOnly()).subscribe({
      next: (contacts) => {
        this.contacts.set(contacts || []);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  openAddModal(): void {
    this.editingContact.set(null);
    this.form.set({ fullName: '', phone: '', email: '', notes: '' });
    this.showModal.set(true);
  }

  openEditModal(contact: Contact): void {
    this.editingContact.set(contact);
    this.form.set({
      fullName: contact.fullName,
      phone: contact.phone || '',
      email: contact.email || '',
      notes: contact.notes || '',
    });
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingContact.set(null);
  }

  saveContact(): void {
    const request = this.form();
    if (!request.fullName.trim()) return;

    const editing = this.editingContact();
    if (editing) {
      this.contactService.updateContact(editing.id, request).subscribe({
        next: () => {
          this.closeModal();
          this.loadContacts();
        },
      });
    } else {
      this.contactService.createContact(request).subscribe({
        next: () => {
          this.closeModal();
          this.loadContacts();
        },
      });
    }
  }

  toggleStatus(contact: Contact): void {
    this.contactService.toggleStatus(contact.id, !contact.active).subscribe({
      next: () => this.loadContacts(),
    });
  }

  viewDetail(contact: Contact): void {
    this.selectedContact.set(contact);
    this.showDetail.set(true);
    this.contactService.getFinancialHistory(contact.id).subscribe({
      next: (history) => this.financialHistory.set(history),
      error: () => this.financialHistory.set([]),
    });
  }

  closeDetail(): void {
    this.showDetail.set(false);
    this.selectedContact.set(null);
    this.financialHistory.set([]);
  }

  toggleActiveFilter(): void {
    this.showActiveOnly.set(!this.showActiveOnly());
    this.loadContacts();
  }

  updateForm(field: keyof ContactRequest, value: string): void {
    this.form.set({ ...this.form(), [field]: value });
  }
}
