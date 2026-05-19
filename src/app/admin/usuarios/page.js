'use client';

import { useState, useEffect } from 'react';
import api from '@/servicios/api';

export default function PaginaUsuariosAdmin() {
    const [usuarios, setUsuarios]               = useState([]);
    const [cargando, setCargando]               = useState(true);
    const [error, setError]                     = useState('');
    const [exito, setExito]                     = useState('');
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [nuevoRol, setNuevoRol]               = useState('');
    const [busqueda, setBusqueda]               = useState('');
    const [filtroRol, setFiltroRol]             = useState('');

    useEffect(() => { cargarUsuarios(); }, []);

    const cargarUsuarios = async () => {
        try {
            const respuesta = await api.get('/admin/usuarios');
            setUsuarios(respuesta.data.datos);
        } catch {
            setError('Error al cargar los usuarios.');
        } finally {
            setCargando(false);
        }
    };

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const coincideBusqueda =
            usuario.usuario.toLowerCase().includes(busqueda.toLowerCase()) ||
            usuario.email.toLowerCase().includes(busqueda.toLowerCase());
        const coincideRol = filtroRol ? usuario.rol === filtroRol : true;
        return coincideBusqueda && coincideRol;
    });

    const abrirEdicion = (usuario) => {
        setUsuarioEditando(usuario);
        setNuevoRol(usuario.rol);
    };

    const guardarRol = async () => {
        try {
            await api.put(`/admin/usuarios/${usuarioEditando.id_usuario}`, { rol: nuevoRol });
            setExito(`Rol de ${usuarioEditando.usuario} actualizado correctamente.`);
            setUsuarioEditando(null);
            cargarUsuarios();
        } catch {
            setError('Error al actualizar el rol.');
        }
    };

    const toggleActivo = async (usuario) => {
        try {
            await api.put(`/admin/usuarios/${usuario.id_usuario}`, { activo: !usuario.activo });
            cargarUsuarios();
        } catch {
            setError('Error al cambiar el estado del usuario.');
        }
    };

    const colorRol = (rol) => {
        if (rol === 'admin')    return { bg: '#EEEDFE', color: '#534AB7' };
        if (rol === 'profesor') return { bg: '#E6F1FB', color: '#0C447C' };
        return { bg: '#EAF3DE', color: '#3B6D11' };
    };

    const contadorPorRol = (rol) => usuarios.filter(u => u.rol === rol).length;

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="mb-4">
                <h2 className="mb-1" style={{ fontWeight: 500 }}>Usuarios</h2>
                <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                    {usuarios.length} usuarios registrados
                </p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {exito && <div className="alert alert-success">{exito}</div>}

            {/* Stats rápidas */}
            <div className="row g-3 mb-4">
                {[
                    { rol: 'alumno',   label: 'Alumnos',        bg: '#EAF3DE', color: '#3B6D11' },
                    { rol: 'profesor', label: 'Profesores',     bg: '#E6F1FB', color: '#0C447C' },
                    { rol: 'admin',    label: 'Administradores', bg: '#EEEDFE', color: '#534AB7' },
                ].map((item) => (
                    <div key={item.rol} className="col-4">
                        <div className="card border-0 shadow-sm" style={{ borderRadius: 12, cursor: 'pointer' }}
                             onClick={() => setFiltroRol(filtroRol === item.rol ? '' : item.rol)}>
                            <div className="card-body p-3 d-flex align-items-center gap-3">
                                <div style={{
                                    width: 40, height: 40, borderRadius: 10,
                                    background: item.bg, color: item.color,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 18,
                                }}>
                                    <i className="bi bi-person"></i>
                                </div>
                                <div>
                                    <div style={{ fontSize: 22, fontWeight: 500 }}>{contadorPorRol(item.rol)}</div>
                                    <div style={{ fontSize: 12, color: '#6c757d' }}>{item.label}</div>
                                </div>
                                {filtroRol === item.rol && (
                                    <span className="badge ms-auto rounded-pill"
                                          style={{ background: item.bg, color: item.color, fontSize: 11 }}>
                                        Filtrado
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Buscador y filtro */}
            <div className="card border-0 shadow-sm mb-3" style={{ borderRadius: 12 }}>
                <div className="card-body p-3">
                    <div className="row g-2">
                        <div className="col-12 col-md-8">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0">
                                    <i className="bi bi-search text-muted"></i>
                                </span>
                                <input type="text"
                                       className="form-control border-start-0"
                                       placeholder="Buscar por nombre o email..."
                                       value={busqueda}
                                       onChange={(e) => setBusqueda(e.target.value)} />
                            </div>
                        </div>
                        <div className="col-12 col-md-4">
                            <select className="form-select"
                                    value={filtroRol}
                                    onChange={(e) => setFiltroRol(e.target.value)}>
                                <option value="">Todos los roles</option>
                                <option value="alumno">Alumno</option>
                                <option value="profesor">Profesor</option>
                                <option value="admin">Administrador</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabla */}
            <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead style={{ background: '#f8f9fa' }}>
                                <tr>
                                    <th className="ps-4 py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Usuario</th>
                                    <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Email</th>
                                    <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Rol</th>
                                    <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Estado</th>
                                    <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}>Registro</th>
                                    <th className="py-3" style={{ fontSize: 13, fontWeight: 500, border: 'none' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuariosFiltrados.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center py-4 text-muted" style={{ fontSize: 14 }}>
                                            No se encontraron usuarios con ese criterio.
                                        </td>
                                    </tr>
                                ) : usuariosFiltrados.map((usuario) => {
                                    const colores = colorRol(usuario.rol);
                                    return (
                                        <tr key={usuario.id_usuario}>
                                            <td className="ps-4 py-3">
                                                <div className="d-flex align-items-center gap-2">
                                                    <div style={{
                                                        width: 32, height: 32, borderRadius: '50%',
                                                        background: colores.bg, color: colores.color,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: 13, fontWeight: 500, flexShrink: 0,
                                                    }}>
                                                        {usuario.usuario.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span style={{ fontSize: 14, fontWeight: 500 }}>{usuario.usuario}</span>
                                                </div>
                                            </td>
                                            <td className="py-3" style={{ fontSize: 14, color: '#6c757d' }}>{usuario.email}</td>
                                            <td className="py-3">
                                                <span className="badge rounded-pill px-3"
                                                      style={{ background: colores.bg, color: colores.color, fontWeight: 400 }}>
                                                    {usuario.rol}
                                                </span>
                                            </td>
                                            <td className="py-3">
                                                <span className="badge rounded-pill"
                                                      style={{
                                                          background: usuario.activo ? '#EAF3DE' : '#FDE8E8',
                                                          color: usuario.activo ? '#3B6D11' : '#8B1A1A',
                                                          fontWeight: 400, fontSize: 11,
                                                      }}>
                                                    {usuario.activo ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </td>
                                            <td className="py-3" style={{ fontSize: 13, color: '#6c757d' }}>
                                                {new Date(usuario.fecha_creacion).toLocaleDateString('es-ES')}
                                            </td>
                                            <td className="py-3">
                                                <div className="d-flex gap-2">
                                                    <button className="btn btn-sm btn-outline-secondary"
                                                            style={{ borderRadius: 8, fontSize: 12 }}
                                                            onClick={() => abrirEdicion(usuario)}>
                                                        Cambiar rol
                                                    </button>
                                                    <button className={`btn btn-sm ${usuario.activo ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                                            style={{ borderRadius: 8, fontSize: 12 }}
                                                            onClick={() => toggleActivo(usuario)}>
                                                        {usuario.activo ? 'Desactivar' : 'Activar'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {usuarioEditando && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content" style={{ borderRadius: 12, border: 'none' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title">Cambiar rol — {usuarioEditando.usuario}</h5>
                                <button className="btn-close" onClick={() => setUsuarioEditando(null)}></button>
                            </div>
                            <div className="modal-body">
                                <label className="form-label">Nuevo rol</label>
                                <select className="form-select"
                                        value={nuevoRol}
                                        onChange={(e) => setNuevoRol(e.target.value)}>
                                    <option value="alumno">Alumno</option>
                                    <option value="profesor">Profesor</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>
                            <div className="modal-footer border-0 pt-0">
                                <button className="btn btn-outline-secondary" style={{ borderRadius: 8 }}
                                        onClick={() => setUsuarioEditando(null)}>
                                    Cancelar
                                </button>
                                <button className="btn btn-primary" style={{ borderRadius: 8 }}
                                        onClick={guardarRol}>
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}