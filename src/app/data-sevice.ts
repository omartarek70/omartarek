import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DataSevice {

  // public islogined = new BehaviorSubject<boolean>(false);

  constructor(private _HttpClient: HttpClient) { }

  userLogin(data: any): Observable<any> {
    let res = this._HttpClient.post("https://dummyjson.com/user/login", data);
    return res;
  }
  userRegister(payload: any) {
  return this._HttpClient.post("https://dummyjson.com/users/add", payload);
}


  islogined = new BehaviorSubject(false);

}


