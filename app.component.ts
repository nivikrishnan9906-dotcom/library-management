import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LibraryService } from './library.service';
import { Book } from './book.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><span class="brand-icon">▤</span><div><b>LibraDesk</b><small>LIBRARY PORTAL</small></div></div>
      <div class="nav-label">WORKSPACE</div>
      <button class="nav active" (click)="section='dashboard'">▦ &nbsp; Dashboard</button>
      <button class="nav" (click)="section='books'">▤ &nbsp; Books</button>
      <button class="nav" (click)="section='issues'; loadIssues()">⇄ &nbsp; Issue / Return</button>
      <div class="side-note"><b>Library made simple.</b><p>Manage books, members and lending activity from one place.</p></div>
      <div class="profile"><div class="avatar">A</div><div><b>Admin</b><small>Administrator</small></div></div>
    </aside>
    <main class="main">
      <header class="topbar"><div><span class="eyebrow">LIBRARY MANAGEMENT</span><h1>{{ section === 'dashboard' ? 'Dashboard' : section === 'books' ? 'Book Collection' : 'Issue & Return' }}</h1></div><div class="top-right"><span class="status-dot"></span> System online</div></header>
      <section *ngIf="section==='dashboard'">
        <div class="welcome"><div><span class="eyebrow light">OVERVIEW</span><h2>Welcome back, Admin 👋</h2><p>Here’s what’s happening in your library today.</p></div><div class="welcome-mark">▤</div></div>
        <div class="stats">
          <div class="stat"><span class="stat-icon purple">▤</span><small>TOTAL BOOK TITLES</small><strong>{{stats.totalBooks ?? books.length}}</strong><em>In your collection</em></div>
          <div class="stat"><span class="stat-icon green">✓</span><small>AVAILABLE COPIES</small><strong>{{stats.availableCopies ?? availableCount}}</strong><em>Ready to borrow</em></div>
          <div class="stat"><span class="stat-icon orange">⇄</span><small>BOOKS ISSUED</small><strong>{{stats.issuedBooks ?? 0}}</strong><em>Currently borrowed</em></div>
          <div class="stat"><span class="stat-icon blue">▣</span><small>REGISTERED TITLES</small><strong>{{books.length}}</strong><em>Unique records</em></div>
        </div>
        <div class="panel"><div class="panel-head"><div><h3>Recently added books</h3><p>Your latest collection updates</p></div><button class="text-button" (click)="section='books'">View all →</button></div>
          <div class="empty" *ngIf="books.length===0">No books added yet. Add your first book in the Books section.</div>
          <div class="table-wrap" *ngIf="books.length"><table><thead><tr><th>BOOK TITLE</th><th>AUTHOR</th><th>CATEGORY</th><th>AVAILABLE</th></tr></thead><tbody><tr *ngFor="let b of books.slice(0,5)"><td><b>{{b.title}}</b><small class="sub">{{b.isbn}}</small></td><td>{{b.author}}</td><td><span class="tag">{{b.category}}</span></td><td>{{b.availableCopies}} / {{b.totalCopies}}</td></tr></tbody></table></div>
        </div>
      </section>
      <section *ngIf="section==='books'">
        <div class="toolbar"><div><h2>Manage your collection</h2><p>Add, search, edit and remove books.</p></div><button class="primary" (click)="openForm()">＋ Add new book</button></div>
        <div class="panel">
          <div class="search-row"><input [(ngModel)]="search" (input)="loadBooks()" placeholder="Search by title, author, ISBN or category..."><span class="count">{{books.length}} records</span></div>
          <div class="empty" *ngIf="books.length===0">No books found. Add a book to get started.</div>
          <div class="table-wrap" *ngIf="books.length"><table><thead><tr><th>BOOK</th><th>AUTHOR</th><th>ISBN</th><th>CATEGORY</th><th>COPIES</th><th>ACTIONS</th></tr></thead><tbody><tr *ngFor="let b of books"><td><b>{{b.title}}</b></td><td>{{b.author}}</td><td>{{b.isbn}}</td><td><span class="tag">{{b.category}}</span></td><td>{{b.availableCopies}} / {{b.totalCopies}}</td><td><button class="mini" (click)="editBook(b)">Edit</button><button class="mini danger" (click)="removeBook(b)">Delete</button></td></tr></tbody></table></div>
        </div>
      </section>
      <section *ngIf="section==='issues'">
        <div class="toolbar"><div><h2>Circulation desk</h2><p>Issue books to students and record returns.</p></div></div>
        <div class="two-col">
          <div class="panel form-panel"><h3>Issue a book</h3><label>Choose book</label><select [(ngModel)]="issueForm.bookId"><option value="">Select available book</option><option *ngFor="let b of books" [value]="b._id" [disabled]="b.availableCopies<1">{{b.title}} ({{b.availableCopies}} available)</option></select><label>Student name</label><input [(ngModel)]="issueForm.studentName" placeholder="Enter student name"><label>Student ID</label><input [(ngModel)]="issueForm.studentId" placeholder="Enter student register number"><button class="primary full" (click)="issue()">Issue book</button></div>
          <div class="panel"><h3>Active loans</h3><div class="empty" *ngIf="issues.length===0">No active or previous loans to display.</div><div class="loan" *ngFor="let i of issues"><div><b>{{i.book?.title || 'Book'}}</b><small>{{i.studentName}} · {{i.studentId}}</small></div><span class="tag" [class.returned]="i.status==='Returned'">{{i.status}}</span><button *ngIf="i.status==='Issued'" class="mini" (click)="returnLoan(i._id)">Return</button></div></div>
        </div>
      </section>
      <div class="toast" *ngIf="message" [class.error]="isError">{{message}}</div>
    </main>
  </div>
  <div class="modal-backdrop" *ngIf="showForm" (click)="closeForm()"><div class="modal" (click)="$event.stopPropagation()"><div class="modal-head"><div><h2>{{editing ? 'Edit book' : 'Add a new book'}}</h2><p>Enter the book details below.</p></div><button class="close" (click)="closeForm()">×</button></div>
    <label>Book title *</label><input [(ngModel)]="form.title" placeholder="e.g. The Alchemist">
    <label>Author *</label><input [(ngModel)]="form.author" placeholder="Author name">
    <label>ISBN *</label><input [(ngModel)]="form.isbn" placeholder="ISBN number">
    <label>Category *</label><input [(ngModel)]="form.category" placeholder="e.g. Fiction">
    <label>Total copies *</label><input type="number" min="1" [(ngModel)]="form.totalCopies">
    <div class="modal-actions"><button class="secondary" (click)="closeForm()">Cancel</button><button class="primary" (click)="saveBook()">{{editing ? 'Save changes' : 'Add book'}}</button></div>
  </div></div>
  `,
})
export class AppComponent implements OnInit {
  private api = inject(LibraryService);
  section = 'dashboard';
  books: Book[] = [];
  issues: any[] = [];
  stats: any = {};
  search = '';
  message = '';
  isError = false;
  showForm = false;
  editing: Book | null = null;
  form: any = this.blankForm();
  issueForm = { bookId: '', studentName: '', studentId: '' };

  get availableCount(): number { return this.books.reduce((n, b) => n + b.availableCopies, 0); }
  ngOnInit(): void { this.refresh(); }
  blankForm(): any { return { title: '', author: '', isbn: '', category: '', totalCopies: 1 }; }
  refresh(): void { this.loadBooks(); this.api.getStats().subscribe({next: s => this.stats=s, error: () => {}}); }
  loadBooks(): void { this.api.getBooks(this.search).subscribe({next: b => this.books=b, error: e => this.notify(e.error?.message || 'Could not load books.', true)}); }
  loadIssues(): void { this.api.getIssues().subscribe({next: i => this.issues=i, error: () => this.notify('Could not load issue records.', true)}); }
  openForm(): void { this.editing=null; this.form=this.blankForm(); this.showForm=true; }
  editBook(book: Book): void { this.editing=book; this.form={...book}; this.showForm=true; }
  closeForm(): void { this.showForm=false; }
  saveBook(): void {
    if (!this.form.title?.trim() || !this.form.author?.trim() || !this.form.isbn?.trim() || !this.form.category?.trim() || Number(this.form.totalCopies)<1) { this.notify('Please complete all fields. Total copies must be at least 1.', true); return; }
    const request = this.editing ? this.api.updateBook(this.editing._id, this.form) : this.api.addBook(this.form);
    request.subscribe({next: () => { this.closeForm(); this.refresh(); this.notify(this.editing ? 'Book updated successfully.' : 'Book added successfully.'); }, error: e => this.notify(e.error?.message || 'Unable to save book.', true)});
  }
  removeBook(book: Book): void {
    if (!confirm(`Delete "${book.title}"?`)) return;
    this.api.deleteBook(book._id).subscribe({next: () => {this.refresh(); this.notify('Book deleted.');}, error: e => this.notify(e.error?.message || 'Unable to delete book.', true)});
  }
  issue(): void {
    if (!this.issueForm.bookId || !this.issueForm.studentName.trim() || !this.issueForm.studentId.trim()) { this.notify('Select a book and enter student details.', true); return; }
    this.api.issueBook(this.issueForm).subscribe({next: () => {this.issueForm={bookId:'',studentName:'',studentId:''}; this.refresh(); this.loadIssues(); this.notify('Book issued successfully.');}, error: e => this.notify(e.error?.message || 'Unable to issue book.', true)});
  }
  returnLoan(id: string): void { this.api.returnBook(id).subscribe({next: () => {this.refresh(); this.loadIssues(); this.notify('Book returned successfully.');}, error: e => this.notify(e.error?.message || 'Unable to return book.', true)}); }
  notify(msg: string, error=false): void { this.message=msg; this.isError=error; setTimeout(()=>this.message='',3500); }
}
