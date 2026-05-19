'use client';

import { useState, useEffect } from 'react';
import { obtenerMisClases, unirseAClaseConCodigo } from '@/servicios/api';
import Link from 'next/link';

export default function PaginaClasesAlumno() {
    const [clases, setClases] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');
    const [codigo, setCodigo] = useState('');
    const [uniendose, setUniendose] = useState(false);
    const [mostrarModal, setMostrarModal] = useState(false);

    useEffect(() => {
        cargarClases();
    }, []);

    const cargarClases = async () => {
        try {
            const respuesta = await obtenerMisClases();
            console.log(respuesta.data.datos); // ← añade esto temporalmente
            setClases(respuesta.data.datos);
        } catch {
            setError('Error al cargar las clases.');
        } finally {
            setCargando(false);
        }
    };

    const manejarUnirse = async (e) => {
        e.preventDefault();
        setError('');
        setExito('');
        setUniendose(true);
        try {
            const respuesta = await unirseAClaseConCodigo(codigo.toUpperCase());
            setExito(`Te has unido a "${respuesta.data.datos.nombre}" correctamente.`);
            setCodigo('');
            setMostrarModal(false);
            cargarClases();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Código no válido.');
        } finally {
            setUniendose(false);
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
                    <h2 className="mb-1" style={{ fontWeight: 500 }}>Mis clases</h2>
                    <p className="text-muted mb-0" style={{ fontSize: 14 }}>
                        {clases.length} {clases.length === 1 ? 'clase' : 'clases'}
                    </p>
                </div>
                <button className="btn btn-primary" style={{ borderRadius: 8 }}
                    onClick={() => setMostrarModal(true)}>
                    <i className="bi bi-plus-lg me-2"></i>Unirse a clase
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {exito && <div className="alert alert-success">{exito}</div>}

            {clases.length === 0 ? (
                <div className="text-center py-5">
                    <i className="bi bi-people" style={{ fontSize: 48, color: '#dee2e6' }}></i>
                    <p className="text-muted mt-3">Todavía no perteneces a ninguna clase.</p>
                    <button className="btn btn-primary" onClick={() => setMostrarModal(true)}>
                        Unirme a mi primera clase
                    </button>
                </div>
            ) : (
                <div className="row g-3">
                    {clases.map((clase) => (
                        <div key={clase.id_clase} className="col-12 col-md-6 col-xl-4">
                            <div className="card border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
                                <div className="card-body p-4">
                                    <div className="d-flex align-items-center gap-3 mb-3">
                                        <div style={{
                                            width: 44, height: 44, borderRadius: 10,
                                            background: '#E6F1FB', color: '#185FA5',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 20,
                                        }}>
                                            <i className="bi bi-people-fill"></i>
                                        </div>
                                        <div>
                                            <h5 className="mb-0" style={{ fontSize: 15, fontWeight: 500 }}>
                                                {clase.nombre}
                                            </h5>
                                            {clase.categoria && (
                                                <span style={{ fontSize: 12, color: '#6c757d' }}>
                                                    {clase.categoria.nombre}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {clase.descripcion && (
                                        <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                                            {clase.descripcion}
                                        </p>
                                    )}

                                    <div className="d-flex align-items-center gap-2 mb-3"
                                        style={{ fontSize: 13, color: '#6c757d' }}>
                                        <i className="bi bi-person-fill"></i>
                                        <span>Profesor: {clase.profesor?.usuario}</span>
                                    </div>

                                    <Link href={`/alumno/asignaciones?clase=${clase.id_clase}`}
                                        className="btn btn-sm btn-outline-primary w-100"
                                        style={{ borderRadius: 8 }}>
                                        Ver tests asignados
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal unirse */}
            {mostrarModal && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content" style={{ borderRadius: 12, border: 'none' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title">Unirse a una clase</h5>
                                <button className="btn-close" onClick={() => setMostrarModal(false)}></button>
                            </div>
                            <form onSubmit={manejarUnirse}>
                                <div className="modal-body">
                                    <p className="text-muted mb-3" style={{ fontSize: 14 }}>
                                        Introduce el código que te ha dado tu profesor para unirte a la clase.
                                    </p>
                                    <input
                                        type="text"
                                        className="form-control text-center"
                                        style={{ fontSize: 24, letterSpacing: 6, fontWeight: 500 }}
                                        placeholder="XXXXXXXX"
                                        maxLength={8}
                                        value={codigo}
                                        onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                                        required
                                    />
                                </div>
                                <div className="modal-footer border-0 pt-0">
                                    <button type="button" className="btn btn-outline-secondary"
                                        style={{ borderRadius: 8 }}
                                        onClick={() => setMostrarModal(false)}>
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn btn-primary"
                                        style={{ borderRadius: 8 }}
                                        disabled={uniendose || codigo.length < 8}>
                                        {uniendose ? 'Uniéndose...' : 'Unirse'}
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