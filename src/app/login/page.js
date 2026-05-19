'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexto/AuthContexto';
import Link from 'next/link';

export default function PaginaLogin() {
    const { login } = useAuth();
    const router = useRouter();

    const [formulario, setFormulario] = useState({ email: '', contrasena: '' });
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const manejarCambio = (e) => {
        setFormulario({ ...formulario, [e.target.name]: e.target.value });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        setError('');
        setCargando(true);
        try {
            const usuario = await login(formulario.email, formulario.contrasena);
            if (usuario.rol === 'profesor') router.push('/profesor/clases');
            if (usuario.rol === 'alumno') router.push('/alumno/clases');
            if (usuario.rol === 'admin') router.push('/admin/usuarios');
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Credenciales incorrectas.');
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
            <div style={{ width: '100%', maxWidth: 420 }}>
                {/* Logo */}
                <div className="text-center mb-4">
                    <Link href="/" style={{ textDecoration: 'none' }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: 16,
                            background: 'rgba(255,255,255,0.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 12px',
                            backdropFilter: 'blur(10px)',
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
                    <h2 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Iniciar sesión</h2>
                    <p style={{ fontSize: 14, color: '#6c757d', marginBottom: '1.5rem' }}>
                        Bienvenido de nuevo
                    </p>

                    {error && (
                        <div className="alert alert-danger py-2" style={{ fontSize: 14, borderRadius: 8 }}>
                            <i className="bi bi-exclamation-circle me-2"></i>{error}
                        </div>
                    )}

                    <form onSubmit={manejarEnvio}>
                        <div className="mb-3">
                            <label className="form-label" style={{ fontSize: 14, fontWeight: 500 }}>
                                Email
                            </label>
                            <input type="email" name="email"
                                className="form-control"
                                style={{ borderRadius: 8 }}
                                placeholder="tu@email.com"
                                value={formulario.email}
                                onChange={manejarCambio}
                                required />
                        </div>

                        <div className="mb-4">
                            <label className="form-label" style={{ fontSize: 14, fontWeight: 500 }}>
                                Contraseña
                            </label>
                            <input type="password" name="contrasena"
                                className="form-control"
                                style={{ borderRadius: 8 }}
                                placeholder="••••••••"
                                value={formulario.contrasena}
                                onChange={manejarCambio}
                                required />
                        </div>

                        <button type="submit"
                            className="btn btn-primary w-100"
                            style={{ borderRadius: 8, background: '#185FA5', border: 'none', padding: '10px' }}
                            disabled={cargando}>
                            {cargando ? (
                                <><span className="spinner-border spinner-border-sm me-2"></span>Entrando...</>
                            ) : 'Iniciar sesión'}
                        </button>
                    </form>

                    <p className="text-center mt-3 mb-0" style={{ fontSize: 14, color: '#6c757d' }}>
                        ¿No tienes cuenta?{' '}
                        <Link href="/registro" style={{ color: '#185FA5', fontWeight: 500 }}>
                            Regístrate
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}