import { CanActivateFn, Router } from '@angular/router';
import { DataSevice } from './data-sevice';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (_route, _state) => {
  const dataService = inject(DataSevice);
  const router = inject(Router);
  if (dataService.islogined.value) {
    return true;
  } else {
    router.navigate(['/login']);
    return false;
  }
};
