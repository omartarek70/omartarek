import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { filter, firstValueFrom, take } from 'rxjs';
import { AuthService } from './auth.service';

async function waitReady(auth: AuthService) {
  await firstValueFrom(auth.ready$.pipe(filter((r) => r), take(1)));
}

function guestTarget(): string {
  const slug = localStorage.getItem('pt_slug');
  return slug ? `/t/${slug}` : '/';
}

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await waitReady(auth);
  if (auth.isLoggedIn) return true;
  return router.parseUrl(guestTarget());
};

export const studentGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await waitReady(auth);
  if (!auth.isLoggedIn) return router.parseUrl(guestTarget());
  if (auth.role === 'student') return true;
  return router.parseUrl('/dashboard');
};

export const teacherGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await waitReady(auth);
  if (!auth.isLoggedIn) return router.parseUrl(guestTarget());
  if (auth.role === 'teacher') return true;
  return router.parseUrl('/home');
};
