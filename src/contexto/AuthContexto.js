'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { iniciarSesion, cerrarSesion, registrarUsuario } from '@/servicios/api';

const AuthContexto = createContext(null);

export function AuthProveedor({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [token, setToken] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Recuperar sesión guardada al cargar la app
    useEffect(() => {
        const tokenGuardado = localStorage.getItem('token');
        const usuarioGuardado = localStorage.getItem('usuario');

        if (tokenGuardado && usuarioGuardado) {
            setToken(tokenGuardado);
            setUsuario(JSON.parse(usuarioGuardado));
        }
        setCargando(false);
    }, []);

    const login = async (email, contrasena) => {
        const respuesta = await iniciarSesion({ email, contrasena });
        const { usuario: usuarioRecibido, token: tokenRecibido } = respuesta.data.datos;

        localStorage.setItem('token', tokenRecibido);
        localStorage.setItem('usuario', JSON.stringify(usuarioRecibido));

        setToken(tokenRecibido);
        setUsuario(usuarioRecibido);

        return usuarioRecibido;
    };

    const registro = async (datos) => {
        const respuesta = await registrarUsuario(datos);
        const { usuario: usuarioRecibido, token: tokenRecibido } = respuesta.data.datos;

        localStorage.setItem('token', tokenRecibido);
        localStorage.setItem('usuario', JSON.stringify(usuarioRecibido));

        setToken(tokenRecibido);
        setUsuario(usuarioRecibido);

        return usuarioRecibido;
    };

    const logout = async () => {
        try {
            await cerrarSesion();
        } catch {
            // Si falla el logout en el servidor igual limpiamos local
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
            setToken(null);
            setUsuario(null);
        }
    };

    return (
        <AuthContexto.Provider value={{ usuario, setUsuario, token, cargando, login, logout, registro }}>
            {children}
        </AuthContexto.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContexto);
    if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProveedor');
    return contexto;
}