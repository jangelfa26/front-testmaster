'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexto/AuthContexto';

export default function Navbar() {
    const { usuario, logout } = useAuth();
    const router = useRouter();

    const manejarLogout = async () => {
        await logout();
        router.push('/login');
    };

    const rutaInicio = {
        profesor: '/profesor/clases',
        alumno: '/alumno/clases',
        admin: '/admin/usuarios',
    }[usuario?.rol] ?? '/';

    return (
        <nav className="navbar navbar-expand-lg bg-white border-bottom px-4" style={{ minHeight: 60 }}>
            <Link className="navbar-brand fw-500 d-flex align-items-center gap-2" href={rutaInicio}
                style={{ fontSize: 18, color: '#185FA5', textDecoration: 'none' }}>
                <div style={{
                    width: 32, height: 32, borderRadius: 8, background: '#E6F1FB',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <i className="bi bi-mortarboard-fill" style={{ fontSize: 16, color: '#185FA5' }}></i>
                </div>
                TestMaster
            </Link>

            <button className="navbar-toggler border-0" type="button"
                data-bs-toggle="collapse" data-bs-target="#menuNavbar">
                <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse" id="menuNavbar">
                {/* Links según rol */}
                <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                    {usuario?.rol === 'profesor' && <>
                        <li className="nav-item">
                            <Link className="nav-link" href="/profesor/clases">Mis clases</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" href="/profesor/tests">Mis tests</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" href="/profesor/generador">Crear fisico</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" href="/profesor/resultados">Resultados</Link>
                        </li>
                    </>}
                    {usuario?.rol === 'alumno' && <>
                        <li className="nav-item">
                            <Link className="nav-link" href="/alumno/clases">Mis clases</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" href="/alumno/asignaciones">Mis tests</Link>
                        </li>

                        <li className="nav-item">
                            <Link className="nav-link" href="/alumno/resultados">Resultados</Link>
                        </li>
                    </>}
                    {usuario?.rol === 'admin' && <>
                        <li className="nav-item">
                            <Link className="nav-link" href="/admin/usuarios">Usuarios</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" href="/admin/categorias">Categorías</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" href="/admin/actividad">Actividad</Link>
                        </li>
                    </>}
                </ul>

                {/* Usuario y logout */}
                <div className="d-flex align-items-center gap-3">
                    <div className="d-flex align-items-center gap-2">
                        <Link href="/perfil" style={{ textDecoration: 'none' }}
                            className="d-flex align-items-center gap-2">
                            <div style={{
                                width: 32, height: 32, borderRadius: '50%',
                                background: '#E6F1FB', color: '#185FA5',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 13, fontWeight: 500,
                            }}>
                                {usuario?.usuario?.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontSize: 14, color: '#495057' }}>{usuario?.usuario}</span>
                            <span className="badge rounded-pill" style={{
                                background: '#E6F1FB', color: '#0C447C', fontSize: 11, fontWeight: 400,
                            }}>
                                {usuario?.rol}
                            </span>
                        </Link>
                    </div>
                    <button className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}
                        onClick={manejarLogout}>
                        <i className="bi bi-box-arrow-right me-1"></i>
                        Salir
                    </button>
                </div>
            </div>
        </nav>
    );
}