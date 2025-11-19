import { Component, OnDestroy } from '@angular/core';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false,
})
export class SettingsPage implements OnDestroy {
  // Email real del usuario autenticado
  email: string = '';

  private unsubAuth?: () => void;

  // Inputs de contraseña
  currentPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';

  // Toggles para mostrar/ocultar
  showCurr: boolean = false;
  showNew: boolean = false;
  showConfirm: boolean = false;

  constructor(private auth: Auth) {
    // Suscribir cambios de sesión para reflejar el correo real
    this.unsubAuth = onAuthStateChanged(this.auth, (user) => {
      this.email = user?.email ?? '';
    });
  }

  ngOnDestroy(): void {
    this.unsubAuth?.();
  }

  // Botón guardar (solo UI)
  save(): void {
    console.log('Guardar cambios (UI):', {
      email: this.email,
      currentPassword: this.currentPassword ? '***' : '',
      newPassword: this.newPassword ? '***' : '',
      confirmPassword: this.confirmPassword ? '***' : '',
    });
  }
}