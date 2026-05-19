'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexto/AuthContexto';
import Link from 'next/link';

export default function PaginaInicio() {
    const { usuario, cargando } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (cargando || !usuario) return;
        if (usuario.rol === 'profesor') router.replace('/profesor/clases');
        if (usuario.rol === 'alumno')   router.replace('/alumno/clases');
        if (usuario.rol === 'admin')    router.replace('/admin/usuarios');
    }, [usuario, cargando, router]);

    if (cargando) return null;
    if (usuario)  return null;

    return (
        <>
            <style>{`
                @keyframes flotar { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
                @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
                @keyframes pulsar { 0%,100%{opacity:1} 50%{opacity:0.4} }
                @keyframes entrar { from{opacity:0;transform:scale(0.94)} to{opacity:1;transform:scale(1)} }
                .nav-logo-icon { animation: flotar 3s ease-in-out infinite; }
                .hero-contenido { animation: fadeUp 0.6s ease both; }
                .mockup-app { animation: entrar 0.7s 0.2s ease both; }
                .dot-pulsar { animation: pulsar 2s ease-in-out infinite; }
            `}</style>

            {/* ── Navbar ─────────────────────────────────────────────── */}
            <nav style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '1.25rem 2rem',
                borderBottom: '0.5px solid #dee2e6',
                background: '#fff',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 500 }}>
                    <div className="nav-logo-icon" style={{
                        width: 36, height: 36, borderRadius: 10, background: '#E6F1FB',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <i className="bi bi-mortarboard-fill" style={{ fontSize: 18, color: '#185FA5' }}></i>
                    </div>
                    TestMaster
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <Link href="/registro" className="btn btn-outline-secondary btn-sm px-3" style={{ borderRadius: 8 }}>
                        Registrarse
                    </Link>
                    <Link href="/login" className="btn btn-primary btn-sm px-3" style={{ borderRadius: 8, background: '#185FA5', border: 'none' }}>
                        Iniciar sesión
                    </Link>
                </div>
            </nav>

            {/* ── Hero ───────────────────────────────────────────────── */}
            <div style={{ background: '#0C447C', borderBottom: '0.5px solid #042C53', padding: '5rem 2rem 3.5rem' }}>
                <div className="hero-contenido text-center mx-auto" style={{ maxWidth: 640 }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        background: 'rgba(255,255,255,0.12)', color: '#B5D4F4',
                        border: '0.5px solid rgba(255,255,255,0.2)',
                        padding: '5px 14px', borderRadius: 999, fontSize: 12, marginBottom: '1.5rem',
                    }}>
                        <span className="dot-pulsar" style={{ width: 6, height: 6, borderRadius: '50%', background: '#85B7EB', display: 'inline-block' }}></span>
                        José Ángel Frade Álvarez - TestMaster - TFG DAW 2025
                    </div>

                    <h1 style={{ fontSize: 52, fontWeight: 500, lineHeight: 1.1, color: '#fff', marginBottom: '1.25rem', letterSpacing: -2 }}>
                        El aula digital<br />
                        que tu clase <span style={{ color: '#85B7EB' }}>necesita</span>
                    </h1>

                    <p style={{ fontSize: 17, color: '#B5D4F4', lineHeight: 1.7, maxWidth: 440, margin: '0 auto 2.5rem' }}>
                        Crea, asigna y corrige tests digitales y físicos. Gestiona clases, alumnos y resultados desde un solo lugar.
                    </p>

                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link href="/registro" style={{
                            background: '#fff', color: '#0C447C', border: 'none',
                            padding: '13px 28px', borderRadius: 10, fontSize: 15, fontWeight: 500,
                            textDecoration: 'none', display: 'inline-block',
                        }}>
                            Empezar gratis
                        </Link>
                        <Link href="/login" style={{
                            background: 'transparent', color: '#fff',
                            border: '1.5px solid rgba(255,255,255,0.4)',
                            padding: '13px 28px', borderRadius: 10, fontSize: 15,
                            textDecoration: 'none', display: 'inline-block',
                        }}>
                            Iniciar sesión
                        </Link>
                    </div>
                </div>
            </div>

            {/* ── Mockup ─────────────────────────────────────────────── */}
            <div style={{ padding: '3rem 2rem', maxWidth: 640, margin: '0 auto' }}>
                <div className="mockup-app" style={{ border: '0.5px solid #dee2e6', borderRadius: 16, overflow: 'hidden' }}>
                    <div style={{ background: '#f8f9fa', padding: '10px 16px', borderBottom: '0.5px solid #dee2e6', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#E24B4A', display: 'inline-block' }}></span>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF9F27', display: 'inline-block' }}></span>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#639922', display: 'inline-block' }}></span>
                        <span style={{ flex: 1, background: '#fff', border: '0.5px solid #dee2e6', borderRadius: 6, padding: '4px 12px', fontSize: 12, color: '#adb5bd' }}>
                            testmaster.app/profesor/clases
                        </span>
                    </div>
                    <div style={{ background: '#fff', padding: '1.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <span style={{ fontSize: 15, fontWeight: 500 }}>Mis clases</span>
                            <Link href="/registro" className="btn btn-primary btn-sm" style={{ background: '#185FA5', border: 'none', borderRadius: 7, fontSize: 12 }}>
                                + Nueva clase
                            </Link>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: '1rem' }}>
                            {[['3','Clases activas'],['47','Alumnos'],['12','Tests creados']].map(([n, l]) => (
                                <div key={l} style={{ background: '#f8f9fa', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                                    <div style={{ fontSize: 22, fontWeight: 500 }}>{n}</div>
                                    <div style={{ fontSize: 11, color: '#6c757d', marginTop: 2 }}>{l}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {[
                                { icono: 'book', nombre: 'Lengua Castellana 1ºB', sub: '18 alumnos · 4 tests', bg: '#E6F1FB', color: '#185FA5', badgeBg: '#E6F1FB', badgeColor: '#0C447C', estado: 'Activa' },
                                { icono: 'calculator', nombre: 'Matemáticas 2ºA', sub: '21 alumnos · 5 tests', bg: '#EAF3DE', color: '#3B6D11', badgeBg: '#EAF3DE', badgeColor: '#3B6D11', estado: 'Activa' },
                                { icono: 'globe', nombre: 'Historia 3ºC', sub: '8 alumnos · 3 tests', bg: '#FAEEDA', color: '#854F0B', badgeBg: '#FAEEDA', badgeColor: '#854F0B', estado: '2 pendientes' },
                            ].map((clase) => (
                                <div key={clase.nombre} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 8, border: '0.5px solid #dee2e6' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ width: 32, height: 32, borderRadius: 7, background: clase.bg, color: clase.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <i className={`bi bi-${clase.icono}`} style={{ fontSize: 15 }}></i>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: 13, fontWeight: 500 }}>{clase.nombre}</div>
                                            <div style={{ fontSize: 11, color: '#6c757d' }}>{clase.sub}</div>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 999, background: clase.badgeBg, color: clase.badgeColor }}>
                                        {clase.estado}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Funcionalidades ────────────────────────────────────── */}
            <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', gap: 12, maxWidth: 400, margin: '0 auto 2.5rem', padding: '0 2rem' }}>
                <span style={{ flex: 1, height: '0.5px', background: '#dee2e6' }}></span>
                <span style={{ fontSize: 13, color: '#adb5bd' }}>Qué puedes hacer con TestMaster</span>
                <span style={{ flex: 1, height: '0.5px', background: '#dee2e6' }}></span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12, maxWidth: 640, margin: '0 auto 4rem', padding: '0 2rem' }}>
                {[
                    { icono: 'pencil-square', color: '#185FA5', titulo: 'Tests digitales',    texto: 'Corrección automática con temporizador y preguntas aleatorias.' },
                    { icono: 'file-earmark-pdf', color: '#993C1D', titulo: 'Tests físicos',   texto: 'Constructor de exámenes imprimibles con exportación a PDF.' },
                    { icono: 'people-fill', color: '#0F6E56', titulo: 'Gestión de clases',    texto: 'Código de unión único para que los alumnos entren solos.' },
                    { icono: 'bar-chart-fill', color: '#534AB7', titulo: 'Panel de resultados', texto: 'Rendimiento por alumno y por clase en tiempo real.' },
                ].map((f) => (
                    <div key={f.titulo} style={{ background: '#fff', border: '0.5px solid #dee2e6', borderRadius: 12, padding: '1.25rem' }}>
                        <i className={`bi bi-${f.icono}`} style={{ fontSize: 20, color: f.color, display: 'block', marginBottom: 10 }}></i>
                        <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{f.titulo}</h3>
                        <p style={{ fontSize: 12, color: '#6c757d', lineHeight: 1.5, margin: 0 }}>{f.texto}</p>
                    </div>
                ))}
            </div>

            {/* ── Roles ──────────────────────────────────────────────── */}
            <div style={{ textAlign: 'center', padding: '0 2rem 4rem', maxWidth: 640, margin: '0 auto' }}>
                <h2 style={{ fontSize: 22, fontWeight: 500, marginBottom: '0.5rem' }}>Diseñado para todos</h2>
                <p style={{ fontSize: 15, color: '#6c757d', marginBottom: '2rem' }}>Dos roles, una sola plataforma.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, maxWidth: 480, margin: '0 auto' }}>
                    {[
                        { bg: '#E1F5EE', color: '#0F6E56', icono: 'person', titulo: 'Alumno', texto: 'Realiza tests, descarga PDFs y consulta tus resultados.' },
                        { bg: '#E6F1FB', color: '#185FA5', icono: 'easel2', titulo: 'Profesor', texto: 'Crea clases, diseña tests y corrige a tus alumnos.' },
                    ].map((r) => (
                        <div key={r.titulo} style={{ background: '#fff', border: '0.5px solid #dee2e6', borderRadius: 12, padding: '1.5rem 1.25rem', textAlign: 'center' }}>
                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: r.bg, color: r.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, margin: '0 auto 0.75rem' }}>
                                <i className={`bi bi-${r.icono}`}></i>
                            </div>
                            <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{r.titulo}</h3>
                            <p style={{ fontSize: 12, color: '#6c757d', lineHeight: 1.5, margin: 0 }}>{r.texto}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── CTA ────────────────────────────────────────────────── */}
            <div style={{ background: '#1D9E75', borderTop: '0.5px solid #0F6E56', padding: '3.5rem 2rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: 26, fontWeight: 500, color: '#fff', marginBottom: '0.75rem' }}>Listo para empezar</h2>
                <p style={{ fontSize: 15, color: '#9FE1CB', marginBottom: '2rem' }}>
                    Crea tu cuenta gratis y monta tu primera clase en menos de 2 minutos.
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link href="/registro" style={{
                        background: '#fff', color: '#0F6E56', border: 'none',
                        padding: '13px 28px', borderRadius: 10, fontSize: 15, fontWeight: 500,
                        textDecoration: 'none', display: 'inline-block',
                    }}>
                        Crear cuenta
                    </Link>
                    <Link href="/login" style={{
                        background: 'transparent', color: '#fff',
                        border: '1.5px solid rgba(255,255,255,0.4)',
                        padding: '13px 28px', borderRadius: 10, fontSize: 15,
                        textDecoration: 'none', display: 'inline-block',
                    }}>
                        Iniciar sesión
                    </Link>
                </div>
            </div>

            {/* ── Footer ─────────────────────────────────────────────── */}
            <div style={{ textAlign: 'center', padding: '1.5rem', fontSize: 12, color: '#adb5bd', borderTop: '0.5px solid #dee2e6' }}>
                TestMaster · Proyecto de Fin de Ciclo · DAW 2025
            </div>
        </>
    );
}