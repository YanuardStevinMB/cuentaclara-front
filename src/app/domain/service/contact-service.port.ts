import { Observable } from 'rxjs';
import { Contact, ContactRequest, FinancialHistoryItem } from '../model/contact.model';

export abstract class ContactServicePort {
  abstract getContacts(search?: string, activeOnly?: boolean): Observable<Contact[]>;
  abstract getContactById(id: string): Observable<Contact>;
  abstract createContact(request: ContactRequest): Observable<Contact>;
  abstract updateContact(id: string, request: ContactRequest): Observable<Contact>;
  abstract toggleStatus(id: string, active: boolean): Observable<void>;
  abstract getFinancialHistory(contactId: string): Observable<FinancialHistoryItem[]>;
}
