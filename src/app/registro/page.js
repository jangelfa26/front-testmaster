'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexto/AuthContexto';
import Link from 'next/link';

export default function PaginaRegistro() {
    const { registro } = useAuth();
    const router       = useRouter();

    const [formulario, setFormulario] = useState({
        usuario:                 '',
        email:                   '',
        contrasena:              '',
        contrasena_confirmation: '',
    });

    const [errores, setErrores]           = useState({});
    const [cargando, setCargando]         = useState(false);
    const [errorGeneral, setErrorGeneral] = useState('');

    const validarEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setFormulario({ ...formulario, [name]: value });

        // Validaciones en tiempo real
        const nuevosErrores = { ...errores };

        if (name === 'email') {
            if (value && !validarEmail(value)) {
                nuevosErrores.email = 'Introduce un email válido (ej: usuario@dominio.com)';
            } else {
                delete nuevosErrores.email;
            }
        }

        if (name === 'contrasena') {
            if (value && value.length < 8) {
                nuevosErrores.contrasena = 'La contraseña debe tener al menos 8 caracteres';
            } else {
                delete nuevosErrores.contrasena;
            }
            if (formulario.contrasena_confirmation && value !== formulario.contrasena_confirmation) {
                nuevosErrores.contrasena_confirmation = 'Las contraseñas no coinciden';
            } else {
                delete nuevosErrores.contrasena_confirmation;
            }
        }

        if (name === 'contrasena_confirmation') {
            if (value && value !== formulario.contrasena) {
                nuevosErrores.contrasena_confirmation = 'Las contraseñas no coinciden';
            } else {
                delete nuevosErrores.contrasena_confirmation;
            }
        }

        if (name === 'usuario') {
            if (value && value.length < 3) {
                nuevosErrores.usuario = 'El nombre de usuario debe tener al menos 3 caracteres';
            } else {
                delete nuevosErrores.usuario;
            }
        }

        setErrores(nuevosErrores);
    };

    const hayErrores = Object.keys(errores).length > 0;
    const formularioIncompleto = !formulario.usuario || !formulario.email ||
                                  !formulario.contrasena || !formulario.contrasena_confirmation;

    const manejarEnvio = async (e) => {
        e.preventDefault();
        if (hayErrores) return;

        setErrorGeneral('');
        setCargando(true);
        try {
            const usuario = await registro({ ...formulario, rol: 'alumno' });
            if (usuario.rol === 'profesor') router.push('/profesor/clases');
            if (usuario.rol === 'alumno')   router.push('/alumno/clases');
        } catch (err) {
            if (err.response?.data?.errores) {
                const erroresServidor = {};
                Object.entries(err.response.data.errores).forEach(([campo, mensajes]) => {
                    erroresServidor[campo] = mensajes[0];
                });
                setErrores(erroresServidor);
            } else {
                setErrorGeneral(err.response?.data?.mensaje || 'Error al crear la cuenta.');
            }
        } finally {
            setCargando(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0C447C 0%, #185FA5 50%, #1D9E75 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '2rem',
        }}>
            <div style={{ width: '100%', maxWidth: 440 }}>
                {/* Logo */}
                <div className="text-center mb-4">
                    <Link href="/" style={{ textDecoration: 'none' }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: 16,
                            background: 'rgba(255,255,255,0.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 12px',
                        }}>
                            <i className="bi bi-mortarboard-fill" style={{ fontSize: 28, color: '#fff' }}></i>
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 500, color: '#fff', letterSpacing: -0.5 }}>
                            TestMaster
                        </div>
                    </Link>
                </div>

                {/* Card */}
                <div style={{
                    background: '#fff',
                    borderRadius: 16,
                    padding: '2rem',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                }}>
                    <h2 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Crear cuenta</h2>
                    <p style={{ fontSize: 14, color: '#6c757d', marginBottom: '1.5rem' }}>
                        Las cuentas se crean como alumno por defecto.
                        Un administrador puede cambiar el rol después.
                    </p>

                    {errorGeneral && (
                        <div className="alert alert-danger py-2" style={{ fontSize: 14, borderRadius: 8 }}>
                            <i className="bi bi-exclamation-circle me-2"></i>{errorGeneral}
                        </div>
                    )}

                    <form onSubmit={manejarEnvio}>
                        {/* Usuario */}
                        <div className="mb-3">
                            <label className="form-label" style={{ fontSize: 14, fontWeight: 500 }}>
                                Nombre de usuario
                            </label>
                            <input type="text" name="usuario"
                                   className={`form-control ${errores.usuario ? 'is-invalid' : formulario.usuario && !errores.usuario ? 'is-valid' : ''}`}
                                   style={{ borderRadius: 8 }}
                                   placeholder="tunombre"
                                   value={formulario.usuario}
                                   onChange={manejarCambio}
                                   required />
                            {errores.usuario && (
                                <div className="invalid-feedback">{errores.usuario}</div>
                            )}
                        </div>

                        {/* Email */}
                        <div className="mb-3">
                            <label className="form-label" style={{ fontSize: 14, fontWeight: 500 }}>
                                Email
                            </label>
                            <input type="email" name="email"
                                   className={`form-control ${errores.email ? 'is-invalid' : formulario.email && !errores.email ? 'is-valid' : ''}`}
                                   style={{ borderRadius: 8 }}
                                   placeholder="tu@email.com"
                                   value={formulario.email}
                                   onChange={manejarCambio}
                                   required />
                            {errores.email && (
                                <div className="invalid-feedback">{errores.email}</div>
                            )}
                        </div>

                        {/* Contraseña */}
                        <div className="mb-3">
                            <label className="form-label" style={{ fontSize: 14, fontWeight: 500 }}>
                                Contraseña
                            </label>
                            <input type="password" name="contrasena"
                                   className={`form-control ${errores.contrasena ? 'is-invalid' : formulario.contrasena && !errores.contrasena ? 'is-valid' : ''}`}
                                   style={{ borderRadius: 8 }}
                                   placeholder="Mínimo 8 caracteres"
                                   value={formulario.contrasena}
                                   onChange={manejarCambio}
                                   required />
                            {errores.contrasena && (
                                <div className="invalid-feedback">{errores.contrasena}</div>
                            )}
                        </div>

                        {/* Confirmar contraseña */}
                        <div className="mb-4">
                            <label className="form-label" style={{ fontSize: 14, fontWeight: 500 }}>
                                Repetir contraseña
                            </label>
                            <input type="password" name="contrasena_confirmation"
                                   className={`form-control ${errores.contrasena_confirmation ? 'is-invalid' : formulario.contrasena_confirmation && !errores.contrasena_confirmation ? 'is-valid' : ''}`}
                                   style={{ borderRadius: 8 }}
                                   placeholder="Repite la contraseña"
                                   value={formulario.contrasena_confirmation}
                                   onChange={manejarCambio}
                                   required />
                            {errores.contrasena_confirmation && (
                                <div className="invalid-feedback">{errores.contrasena_confirmation}</div>
                            )}
                        </div>

                        <button type="submit"
                                className="btn btn-primary w-100"
                                style={{ borderRadius: 8, background: '#185FA5', border: 'none', padding: '10px' }}
                                disabled={cargando || hayErrores || formularioIncompleto}>
                            {cargando ? (
                                <><span className="spinner-border spinner-border-sm me-2"></span>Creando cuenta...</>
                            ) : 'Crear cuenta'}
                        </button>
                    </form>

                    <p className="text-center mt-3 mb-0" style={{ fontSize: 14, color: '#6c757d' }}>
                        ¿Ya tienes cuenta?{' '}
                        <Link href="/login" style={{ color: '#185FA5', fontWeight: 500 }}>
                            Inicia sesión
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}