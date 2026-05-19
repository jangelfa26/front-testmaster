'use client';

import { useState, useEffect } from 'react';
import { obtenerMisClases, crearClase, eliminarClase, obtenerCategorias } from '@/servicios/api';
import Link from 'next/link';

export default function PaginaClasesProfesor() {
    const [clases, setClases]           = useState([]);
    const [categorias, setCategorias]   = useState([]);
    const [cargando, setCargando]       = useState(true);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [error, setError]             = useState('');
    const [formulario, setFormulario]   = useState({ nombre: '', descripcion: '', id_categoria: '' });
    const [guardando, setGuardando]     = useState(false);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [respClases, respCategorias] = await Promise.all([
                obtenerMisClases(),
                obtenerCategorias(),
            ]);
            setClases(respClases.data.datos);
            setCategorias(respCategorias.data.datos);
        } catch {
            setError('Error al cargar las clases.');
        } finally {
            setCargando(false);
        }
    };

    const manejarCambio = (e) => {
        setFormulario({ ...formulario, [e.target.name]: e.target.value });
    };

    const crearNuevaClase = async (e) => {
        e.preventDefault();
        setGuardando(true);
        try {
            await crearClase({
                nombre:       formulario.nombre,
                descripcion:  formulario.descripcion,
                id_categoria: formulario.id_categoria || null,
            });
            setMostrarModal(false);
            setFormulario({ nombre: '', descripcion: '', id_categoria: '' });
            cargarDatos();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al crear la clase.');
        } finally {
            setGuardando(false);
        }
    };

    const eliminarClaseConfirmado = async (idClase, nombreClase) => {
        if (!confirm(`¿Eliminar la clase "${nombreClase}"? Esta acción no se puede deshacer.`)) return;
        try {
            await eliminarClase(idClase);
            cargarDatos();
        } catch {
            setError('Error al eliminar la clase.');
        }
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container-fluid">
            {/* Cabecera */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1" style={{ fontWeight: 500 }}>Mis clases</h2>
                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        {clases.length} {clases.length === 1 ? 'clase activa' : 'clases activas'}
                    </p>
                </div>
                <button className="btn btn-primary" style={{ borderRadius: 8 }}
                        onClick={() => setMostrarModal(true)}>
                    <i className="bi bi-plus-lg me-2"></i>Nueva clase
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Lista de clases */}
            {clases.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-people" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">Todavía no tienes ninguna clase.</p>
                    <button className="btn btn-primary" onClick={() => setMostrarModal(true)}>
                        Crear mi primera clase
                    </button>
                </div>
            ) : (
                <div className="row g-3">
                    {clases.map((clase) => (
                        <div key={clase.id_clase} className="col-12 col-md-6 col-xl-4">
                            <div className="card border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="d-flex align-items-center gap-2">
                                            <div style={{
                                                width: 40, height: 40, borderRadius: 10,
                                                background: '#E6F1FB', color: '#185FA5',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <i className="bi bi-people-fill"></i>
                                            </div>
                                            <div>
                                                <h5 className="mb-0" style={{ fontSize: 15, fontWeight: 500 }}>{clase.nombre}</h5>
                                                {clase.categoria && (
                                                    <span style={{ fontSize: 12, color: '#6c757d' }}>{clase.categoria.nombre}</span>
                                                )}
                                            </div>
                                        </div>
                                        <span className="badge rounded-pill"
                                              style={{ background: '#E6F1FB', color: '#0C447C', fontWeight: 400 }}>
                                            {clase.total_alumnos ?? 0} alumnos
                                        </span>
                                    </div>

                                    {clase.descripcion && (
                                        <p className="text-muted mb-3" style={{ fontSize: 13 }}>{clase.descripcion}</p>
                                    )}

                                    <div className="d-flex align-items-center gap-2 mb-3 p-2 rounded"
                                         style={{ background: '#f8f9fa', fontSize: 13 }}>
                                        <i className="bi bi-key text-muted"></i>
                                        <span className="text-muted">Código:</span>
                                        <strong style={{ letterSpacing: 1 }}>{clase.codigo_union}</strong>
                                    </div>

                                    <div className="d-flex gap-2">
                                        <Link href={`/profesor/clases/${clase.id_clase}`}
                                              className="btn btn-sm btn-primary flex-grow-1"
                                              style={{ borderRadius: 8 }}>
                                            <i className="bi bi-eye me-1"></i>Ver clase
                                        </Link>
                                        <button className="btn btn-sm btn-outline-danger"
                                                style={{ borderRadius: 8 }}
                                                onClick={() => eliminarClaseConfirmado(clase.id_clase, clase.nombre)}>
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal crear clase */}
            {mostrarModal && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content" style={{ borderRadius: 12, border: 'none' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title">Nueva clase</h5>
                                <button className="btn-close" onClick={() => setMostrarModal(false)}></button>
                            </div>
                            <form onSubmit={crearNuevaClase}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Nombre <span className="text-danger">*</span></label>
                                        <input type="text" name="nombre" className="form-control"
                                               placeholder="Ej: Lengua Castellana 1ºB"
                                               value={formulario.nombre}
                                               onChange={manejarCambio} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Descripción</label>
                                        <textarea name="descripcion" className="form-control" rows={2}
                                                  placeholder="Descripción opcional..."
                                                  value={formulario.descripcion}
                                                  onChange={manejarCambio} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Categoría / Materia</label>
                                        <select name="id_categoria" className="form-select"
                                                value={formulario.id_categoria}
                                                onChange={manejarCambio}>
                                            <option value="">Sin categoría</option>
                                            {categorias.map((categoria) => (
                                                <option key={categoria.id_categoria} value={categoria.id_categoria}>
                                                    {categoria.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0">
                                    <button type="button" className="btn btn-outline-secondary"
                                            style={{ borderRadius: 8 }}
                                            onClick={() => setMostrarModal(false)}>
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn btn-primary"
                                            style={{ borderRadius: 8 }}
                                            disabled={guardando}>
                                        {guardando ? 'Creando...' : 'Crear clase'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}