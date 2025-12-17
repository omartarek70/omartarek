import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataSevice } from '../data-sevice';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [CommonModule,FormsModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

 


  loginform = new FormGroup({
    username: new FormControl(),
    password: new FormControl()
  })


 constructor(private _DataSevice: DataSevice, private _Router: Router) {}

  goRegister() {
    // navigate to the register route
    this._Router.navigate(['/register']);
  }

  submitData() {
    console.log(this.loginform.value);

    this._DataSevice.userLogin(this.loginform.value).subscribe((data: any) => {
      console.log(data);
      if (!data.error) {     
        this._DataSevice.islogined.next(true);
        this._Router.navigate(['/home']);
      } else {
        alert('Login failed');
      }
    });
      console.log('Login submitted');
  }
}









