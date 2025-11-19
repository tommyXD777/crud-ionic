import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Auth, signOut } from '@angular/fire/auth';
import { Firestore, collection, addDoc, collectionData, deleteDoc, doc, updateDoc } from '@angular/fire/firestore';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage {
  form = {
    nombre: '',
    edad: undefined as number | undefined,
    direccion: ''
  };

  registros: Array<{ id?: string; nombre: string; edad: number; direccion: string; creadoEn?: Date }>= [];
  editingId: string | null = null;

  constructor(private auth: Auth, private router: Router, private firestore: Firestore, private toastController: ToastController) {
    // Suscribirnos a los cambios en la colección 'registros'
    const ref = collection(this.firestore, 'registros');
    collectionData(ref, { idField: 'id' }).subscribe((docs: any[]) => {
      // Normalizar edad como número
      this.registros = docs.map(d => ({
        id: d.id,
        nombre: d.nombre,
        edad: typeof d.edad === 'string' ? parseInt(d.edad, 10) : d.edad,
        direccion: d.direccion,
        creadoEn: d.creadoEn?.toDate ? d.creadoEn.toDate() : d.creadoEn
      }));
    });
  }

  async crearRegistro(): Promise<void> {
    if (!this.form.nombre || !this.form.edad || !this.form.direccion) return;
    try {
      const ref = collection(this.firestore, 'registros');
      await addDoc(ref, {
        nombre: this.form.nombre.trim(),
        edad: Number(this.form.edad),
        direccion: this.form.direccion.trim(),
        creadoEn: new Date(),
      });
      // limpiar
      this.form = { nombre: '', edad: undefined, direccion: '' };
      this.presentToast('Estudiante registrado correctamente', 'success');
    } catch (e) {
      console.error('Error al crear registro', e);
      this.presentToast('Error al crear el estudiante', 'danger');
    }
  }

  async eliminarRegistro(id?: string): Promise<void> {
    if (!id) return;
    try {
      const ref = doc(this.firestore, 'registros', id);
      await deleteDoc(ref);
      this.presentToast('Estudiante eliminado correctamente', 'success');
    } catch (e) {
      console.error('Error al eliminar registro', e);
      this.presentToast('Error al eliminar el estudiante', 'danger');
    }
  }

  editarRegistro(r: { id?: string; nombre: string; edad: number; direccion: string }): void {
    if (!r.id) return;
    this.editingId = r.id;
    this.form = { nombre: r.nombre, edad: r.edad, direccion: r.direccion };
  }

  async actualizarRegistro(): Promise<void> {
    if (!this.editingId) return;
    if (!this.form.nombre || !this.form.edad || !this.form.direccion) return;
    try {
      const ref = doc(this.firestore, 'registros', this.editingId);
      await updateDoc(ref, {
        nombre: this.form.nombre.trim(),
        edad: Number(this.form.edad),
        direccion: this.form.direccion.trim(),
      });
      this.presentToast('Estudiante actualizado correctamente', 'success');
      this.cancelarEdicion();
    } catch (e) {
      console.error('Error al actualizar estudiante', e);
      this.presentToast('Error al actualizar el estudiante', 'danger');
    }
  }

  cancelarEdicion(): void {
    this.editingId = null;
    this.form = { nombre: '', edad: undefined, direccion: '' };
  }

  private async presentToast(message: string, type: 'success' | 'danger' | 'info' = 'info') {
    const icon = type === 'success' ? 'checkmark-circle-outline' : type === 'danger' ? 'close-circle-outline' : 'information-circle-outline';
    const cssClass = ['app-toast', `app-toast--${type}`];
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'top',
      translucent: true,
      animated: true,
      icon,
      cssClass,
      buttons: [
        {
          icon: 'close-outline',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }

  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
    } catch (e) {
      console.error('Error al cerrar sesión', e);
    } finally {
      this.router.navigate(['/login']);
    }
  }
}