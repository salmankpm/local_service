import Swal from 'sweetalert2';
import '../styles/index.css';

export const customSwal = Swal.mixin({
  background: 'var(--cream, #ffffff)',
  color: 'var(--ink, #1A241E)',
  confirmButtonColor: 'var(--forest, #21392A)',
  cancelButtonColor: 'var(--muted, #6C8074)',
  customClass: {
    popup: 'swal-custom-popup',
    title: 'swal-custom-title',
    confirmButton: 'btn-primary',
    cancelButton: 'btn-ghost'
  },
  buttonsStyling: false // Use our own classes
});

export default customSwal;
