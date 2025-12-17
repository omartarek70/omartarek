import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-fbook',
  imports: [ReactiveFormsModule,CommonModule],
  templateUrl: './fbook.html',
  styleUrl: './fbook.css',
})

export class Fbook {

  studentName: string = "";
  subject: string = "";
  fee: number | null = null;
  notes: string = "";
  paymentMethod: any = "";

  bookingdata = new FormGroup({
    studentName: new FormControl(),
    subject: new FormControl(),
    paymentMethod: new FormControl(),
    fee: new FormControl(),
    notes: new FormControl(),

  })

  bookingsdata: any[] = [];

  SubmitData() {
    // alert("tmam ya user")
    console.log(this.bookingdata.value)
    this.bookingsdata.push(this.bookingdata.value);
    // this.bookingdata.reset();  
  }

  
  clearForm() {
  this.bookingdata.reset();
}
DeleteRow(index: number) {
  this.bookingsdata.splice(index, 1);
}
editIndex: number | null = null;
EditRow(index: number) {
  this.editIndex = index;

  this.bookingdata.patchValue({
    studentName: this.bookingsdata[index].studentName,
    subject: this.bookingsdata[index].subject,
    fee: this.bookingsdata[index].fee,
    paymentMethod: this.bookingsdata[index].paymentMethod,
    notes: this.bookingsdata[index].notes,
  });
}

filteredBookings: any[] = [];
searchControl = new FormControl('');

ngOnInit() {
  
  this.bookingsdata = this.bookingsdata; 
  this.searchControl.valueChanges.subscribe((term: any) => {
    this.filterBookings(term);
  });
  console.log("ok")
}

filterBookings(term: string) {
  if (!term) {
    this.bookingsdata = this.bookingsdata;
    console.log("yes")
    return;
  }

  let searchTerm = term.toLowerCase();

  this.bookingsdata = this.bookingsdata.filter(item =>
    item.studentName.toLowerCase().includes(searchTerm) ||
    item.subject.toLowerCase().includes(searchTerm) ||
    item.paymentMethod.toLowerCase().includes(searchTerm)
  );

  console.log("omar")
}



}



