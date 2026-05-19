'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexto/AuthContexto';
import Navbar from '@/componentes/Navbar';
import Spinner from '@/componentes/Spinner';

export default function LayoutProfesor({ children }) {
    const { usuario, cargando } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (cargando) return;
        if (!usuario) { router.replace('/login'); return; }
        if (usuario.rol !== 'profesor' && usuario.rol !== 'admin') {
            router.replace('/login');
        }
    }, [usuario, cargando, router]);

    if (cargando) return <Spinner />;
    if (!usuario) return null;

    return (
        <>
            <Navbar />
            <main className="container-fluid py-4 px-4" style={{ background: '#f8f9fa', minHeight: 'calc(100vh - 60px)' }}>
                {children}
            </main>
        </>
    );
}