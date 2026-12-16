import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from './book.model';

@Injectable({ providedIn: 'root' })
export class LibraryService {
  private http = inject(HttpClient);
  private api = '/api';

  getBooks(search = ''): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.api}/books`, { params: search ? { search } : {} });
  }
  addBook(book: Partial<Book>): Observable<Book> {
    return this.http.post<Book>(`${this.api}/books`, book);
  }
  updateBook(id: string, book: Partial<Book>): Observable<Book> {
    return this.http.put<Book>(`${this.api}/books/${id}`, book);
  }
  deleteBook(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/books/${id}`);
  }
  issueBook(data: { bookId: string; studentName: string; studentId: string }): Observable<any> {
    return this.http.post(`${this.api}/issues`, data);
  }
  returnBook(issueId: string): Observable<any> {
    return this.http.put(`${this.api}/issues/${issueId}/return`, {});
  }
  getIssues(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/issues`);
  }
  getStats(): Observable<any> {
    return this.http.get(`${this.api}/stats`);
  }
}
