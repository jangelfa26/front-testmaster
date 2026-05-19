'use client';

import { useState, useEffect } from 'react';
import api from '@/servicios/api';

export default function PaginaCategoriasAdmin() {
    const [categorias, setCategorias]     = useState([]);
    const [cargando, setCargando]         = useState(true);
    const [error, setError]               = useState('');
    const [mostrarModal, setMostrarModal] = useState(false);
    const [editando, setEditando]         = useState(null);
    const [formulario, setFormulario]     = useState({ nombre: '', descripcion: '' });
    const [guardando, setGuardando]       = useState(false);

    useEffect(() => {
        const cargar = async () => {
            try {
                const respuesta = await api.get('/categorias');
                setCategorias(respuesta.data.datos);
            } catch {
                setError('Error al cargar las categorías.');
            } finally {
                setCargando(false);
            }
        };
        cargar();
    }, []);

    const cargarCategorias = async () => {
        try {
            const respuesta = await api.get('/categorias');
            setCategorias(respuesta.data.datos);
        } catch {
            setError('Error al cargar las categorías.');
        }
    };

    const abrirCrear = () => {
        setEditando(null);
        setFormulario({ nombre: '', descripcion: '' });
        setMostrarModal(true);
    };

    const abrirEditar = (categoria) => {
        setEditando(categoria);
        setFormulario({ nombre: categoria.nombre, descripcion: categoria.descripcion || '' });
        setMostrarModal(true);
    };

    const guardar = async (e) => {
        e.preventDefault();
        setGuardando(true);
        try {
            if (editando) {
                await api.put(`/categorias/${editando.id_categoria}`, formulario);
            } else {
                await api.post('/categorias', formulario);
            }
            setMostrarModal(false);
            cargarCategorias();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al guardar la categoría.');
        } finally {
            setGuardando(false);
        }
    };

    const eliminar = async (id, nombre) => {
        if (!confirm(`¿Eliminar la categoría "${nombre}"?`)) return;
        try {
            await api.delete(`/categorias/${id}`);
            cargarCategorias();
        } catch {
            setError('Error al eliminar la categoría.');
        }
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1" style={{ fontWeight: 500 }}>Categorías</h2>
                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        Materias disponibles para las clases
                    </p>
                </div>
                <button className="btn btn-primary" style={{ borderRadius: 8 }}
                        onClick={abrirCrear}>
                    <i className="bi bi-plus-lg me-2"></i>Nueva categoría
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {categorias.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-tag" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">No hay categorías todavía.</p>
                    <button className="btn btn-primary" onClick={abrirCrear}>
                        Crear primera categoría
                    </button>
                </div>
            ) : (
                <div className="row g-3">
                    {categorias.map((categoria) => (
                        <div key={categoria.id_categoria} className="col-12 col-md-6 col-xl-4">
                            <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                                <div className="card-body p-4">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div className="d-flex align-items-center gap-3">
                                            <div style={{
                                                width: 40, height: 40, borderRadius: 10,
                                                background: '#E6F1FB', color: '#185FA5',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                <i className="bi bi-tag-fill"></i>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: 15, fontWeight: 500 }}>{categoria.nombre}</div>
                                                {categoria.descripcion && (
                                                    <div style={{ fontSize: 12, color: '#6c757d' }}>{categoria.descripcion}</div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="d-flex gap-2">
                                            <button className="btn btn-sm btn-outline-secondary"
                                                    style={{ borderRadius: 8 }}
                                                    onClick={() => abrirEditar(categoria)}>
                                                <i className="bi bi-pencil"></i>
                                            </button>
                                            <button className="btn btn-sm btn-outline-danger"
                                                    style={{ borderRadius: 8 }}
                                                    onClick={() => eliminar(categoria.id_categoria, categoria.nombre)}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {mostrarModal && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content" style={{ borderRadius: 12, border: 'none' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title">
                                    {editando ? 'Editar categoría' : 'Nueva categoría'}
                                </h5>
                                <button className="btn-close" onClick={() => setMostrarModal(false)}></button>
                            </div>
                            <form onSubmit={guardar}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">
                                            Nombre <span className="text-danger">*</span>
                                        </label>
                                        <input type="text" className="form-control"
                                               value={formulario.nombre}
                                               onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                                               required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Descripción</label>
                                        <input type="text" className="form-control"
                                               value={formulario.descripcion}
                                               onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })} />
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0">
                                    <button type="button" className="btn btn-outline-secondary"
                                            style={{ borderRadius: 8 }}
                                            onClick={() => setMostrarModal(false)}>
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn btn-primary"
                                            style={{ borderRadius: 8 }} disabled={guardando}>
                                        {guardando ? 'Guardando...' : 'Guardar'}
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