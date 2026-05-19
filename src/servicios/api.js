import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Interceptor — añade el token automáticamente a cada petición
api.interceptors.request.use((configuracion) => {
    const token = localStorage.getItem('token');
    if (token) {
        configuracion.headers.Authorization = `Bearer ${token}`;
    }
    return configuracion;
});

// Interceptor — maneja errores globales
api.interceptors.response.use(
    (respuesta) => respuesta,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ── Autenticación ────────────────────────────────────────────────────────
export const registrarUsuario = (datos) => api.post('/auth/registro', datos);
export const iniciarSesion    = (datos) => api.post('/auth/login', datos);
export const cerrarSesion     = ()      => api.post('/auth/logout');
export const obtenerPerfil    = ()      => api.get('/auth/perfil');
export const actualizarPerfil = (datos) => api.put('/auth/perfil', datos);

// ── Clases ───────────────────────────────────────────────────────────────
export const obtenerMisClases      = ()          => api.get('/clases');
export const crearClase            = (datos)     => api.post('/clases', datos);
export const obtenerClase          = (id)        => api.get(`/clases/${id}`);
export const actualizarClase       = (id, datos) => api.put(`/clases/${id}`, datos);
export const eliminarClase         = (id)        => api.delete(`/clases/${id}`);
export const unirseAClaseConCodigo = (codigo)    => api.post('/clases/unirse', { codigo });
export const obtenerAlumnosDeClase = (id)        => api.get(`/clases/${id}/alumnos`);
export const expulsarAlumnoDeClase = (idClase, idAlumno) => api.delete(`/clases/${idClase}/alumnos/${idAlumno}`);
export const obtenerResultadosDeClase = (id)     => api.get(`/clases/${id}/resultados`);

// ── Tests ────────────────────────────────────────────────────────────────
export const obtenerMisTests    = ()          => api.get('/tests');
export const crearTest          = (datos)     => api.post('/tests', datos);
export const obtenerTest        = (id)        => api.get(`/tests/${id}`);
export const actualizarTest     = (id, datos) => api.put(`/tests/${id}`, datos);
export const eliminarTest       = (id)        => api.delete(`/tests/${id}`);
export const duplicarTest       = (id)        => api.post(`/tests/${id}/duplicar`);
export const publicarTest       = (id)        => api.post(`/tests/${id}/publicar`);
export const subirPDFDeTest     = (id, datos) => api.post(`/tests/${id}/pdf`, datos, { headers: { 'Content-Type': 'multipart/form-data' } });
export const descargarPDFDeTest = (id)        => api.get(`/tests/${id}/pdf`);

// ── Realizar tests ───────────────────────────────────────────────────────
export const obtenerTestParaRealizar = (id)        => api.get(`/tests/${id}/realizar`);
export const entregarRespuestasTest  = (id, datos) => api.post(`/tests/${id}/entregar`, datos);

// ── Preguntas ────────────────────────────────────────────────────────────
export const agregarPregunta    = (idTest, datos)    => api.post(`/tests/${idTest}/preguntas`, datos);
export const actualizarPregunta = (id, datos)        => api.put(`/preguntas/${id}`, datos);
export const eliminarPregunta   = (id)               => api.delete(`/preguntas/${id}`);

// ── Opciones ─────────────────────────────────────────────────────────────
export const agregarOpcion    = (idPregunta, datos) => api.post(`/preguntas/${idPregunta}/opciones`, datos);
export const actualizarOpcion = (id, datos)         => api.put(`/opciones/${id}`, datos);
export const eliminarOpcion   = (id)                => api.delete(`/opciones/${id}`);

// ── Asignaciones ─────────────────────────────────────────────────────────
export const crearAsignacion          = (datos) => api.post('/asignaciones', datos);
export const obtenerMisAsignaciones   = ()      => api.get('/asignaciones/mis-asignaciones');
export const subirEntregaPDF          = (id, datos) => api.post(`/asignaciones/${id}/entrega`, datos, { headers: { 'Content-Type': 'multipart/form-data' } });
export const eliminarAsignacion       = (id)    => api.delete(`/asignaciones/${id}`);

// ── Resultados ───────────────────────────────────────────────────────────
export const obtenerResultado      = (id)        => api.get(`/resultados/${id}`);
export const corregirManualmente   = (id, datos) => api.post(`/resultados/${id}/corregir`, datos);

// ── Categorías ───────────────────────────────────────────────────────────
export const obtenerCategorias  = ()          => api.get('/categorias');
export const crearCategoria     = (datos)     => api.post('/categorias', datos);
export const actualizarCategoria= (id, datos) => api.put(`/categorias/${id}`, datos);
export const eliminarCategoria  = (id)        => api.delete(`/categorias/${id}`);

export default api;