import { Component, OnInit } from '@angular/core';
import { Auth, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  public email: string = '';
  public password: string = '';

  // Necesaria para el toggle de la contraseña en el HTML
  public showPass: boolean = false;

  constructor(
    private auth: Auth,
    private router: Router,
    private alertController: AlertController,
    private loadingController: LoadingController
  ) {}

  ngOnInit(): void {}

  // Si prefieres usar un método en el (click)
  public toggleShowPass(): void {
    this.showPass = !this.showPass;
  }

  public async login(): Promise<void> {
    const loading = await this.loadingController.create({
      message: 'Iniciando sesión...',
    });
    await loading.present();

    try {
      const result = await signInWithEmailAndPassword(this.auth, this.email, this.password);
      console.log('Usuario logueado:', result.user);
      await this.router.navigate(['/home']);
    } catch (error: any) {
      await this.showAlert('Error', error?.message ?? 'Ocurrió un error al iniciar sesión.');
    } finally {
      await loading.dismiss();
    }
  }

  public async loginWithGoogle(): Promise<void> {
    const loading = await this.loadingController.create({
      message: 'Iniciando sesión con Google...',
    });
    await loading.present();

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(this.auth, provider);
      console.log('Usuario logueado con Google:', result.user);
      await this.router.navigate(['/home']);
    } catch (error: any) {
      await this.showAlert('Error', error?.message ?? 'Ocurrió un error con Google.');
    } finally {
      await loading.dismiss();
    }
  }

  private async showAlert(header: string, message: string): Promise<void> {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}