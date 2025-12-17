import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { DataSevice } from '../data-sevice';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './nav.html',
  styleUrl: './nav.css',
})
export class Nav {

//   login = false;
//   constructor(private _Datasevice: DataSevice, private _Router: Router) {
//     this._Datasevice.islogined.subscribe((x) => {
//       this.login = x;
//     })
//   }
//   logout(){
//   this._Datasevice.islogined.next(false);
//   this._Router.navigate(['/login']);
// }



// this._DataService.islogined.subscribe((x: boolean) => {
//   this.isUserLogged = x;
// });
  // isUserLogged = false;

  // constructor(private _DataSevice: DataSevice) {}

  // ngOnInit() {
  //   this._DataSevice.islogined.subscribe((x: boolean) => {
  //     this.isUserLogged = x;
  //   });
  // }

  
  login=false;
constructor(private _Datasevice:DataSevice, private _Router:Router){
  this._Datasevice.islogined.subscribe((x)=>{
this.login=x;
  })
}
logout(){
  this._Datasevice.islogined.next(false);
  this._Router.navigate(['/login']);
}

}
