'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { obtenerTest, obtenerMisClases, obtenerAlumnosDeClase, crearAsignacion } from '@/servicios/api';
import Link from 'next/link';

export default function PaginaAsignarTest() {
    const { idTest } = useParams();

    const [test, setTest]               = useState(null);
    const [clases, setClases]           = useState([]);
    const [alumnos, setAlumnos]         = useState([]);
    const [claseSeleccionada, setClaseSeleccionada] = useState('');
    const [alumnosSeleccionados, setAlumnosSeleccionados] = useState([]);
    const [fechaLimite, setFechaLimite] = useState('');
    const [cargando, setCargando]       = useState(true);
    const [cargandoAlumnos, setCargandoAlumnos] = useState(false);
    const [guardando, setGuardando]     = useState(false);
    const [exito, setExito]             = useState('');
    const [error, setError]             = useState('');

    useEffect(() => {
        cargarDatos();
    }, [idTest]);

    const cargarDatos = async () => {
        try {
            const [respTest, respClases] = await Promise.all([
                obtenerTest(idTest),
                obtenerMisClases(),
            ]);
            setTest(respTest.data.datos);
            setClases(respClases.data.datos);
        } catch {
            setError('Error al cargar los datos.');
        } finally {
            setCargando(false);
        }
    };

    const manejarSeleccionClase = async (idClase) => {
        setClaseSeleccionada(idClase);
        setAlumnosSeleccionados([]);
        setAlumnos([]);

        if (!idClase) return;

        setCargandoAlumnos(true);
        try {
            const respuesta = await obtenerAlumnosDeClase(idClase);
            setAlumnos(respuesta.data.datos);
        } catch {
            setError('Error al cargar los alumnos de la clase.');
        } finally {
            setCargandoAlumnos(false);
        }
    };

    const toggleAlumno = (idUsuario) => {
        setAlumnosSeleccionados(prev =>
            prev.includes(idUsuario)
                ? prev.filter(id => id !== idUsuario)
                : [...prev, idUsuario]
        );
    };

    const seleccionarTodos = () => {
        if (alumnosSeleccionados.length === alumnos.length) {
            setAlumnosSeleccionados([]);
        } else {
            setAlumnosSeleccionados(alumnos.map(alumno => alumno.id_usuario));
        }
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        setError('');
        setExito('');

        if (!claseSeleccionada) {
            setError('Selecciona una clase.');
            return;
        }
        if (alumnosSeleccionados.length === 0) {
            setError('Selecciona al menos un alumno.');
            return;
        }

        setGuardando(true);
        try {
            await crearAsignacion({
                id_test:      parseInt(idTest),
                id_clase:     parseInt(claseSeleccionada),
                ids_alumnos:  alumnosSeleccionados,
                fecha_limite: fechaLimite || null,
            });
            setExito(`Test asignado correctamente a ${alumnosSeleccionados.length} alumno(s).`);
            setAlumnosSeleccionados([]);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al asignar el test.');
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div className="container" style={{ maxWidth: 640 }}>
            <div className="d-flex align-items-center gap-3 mb-4">
                <Link href="/profesor/tests" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}>
                    <i className="bi bi-arrow-left"></i>
                </Link>
                <div>
                    <h2 className="mb-0" style={{ fontWeight: 500 }}>Asignar test</h2>
                    {test && <span className="text-muted" style={{ fontSize: 14 }}>{test.titulo}</span>}
                </div>
            </div>

            {error  && <div className="alert alert-danger">{error}</div>}
            {exito  && <div className="alert alert-success">{exito}</div>}

            <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                <div className="card-body p-4">
                    <form onSubmit={manejarEnvio}>

                        {/* Selección de clase */}
                        <div className="mb-4">
                            <label className="form-label fw-500">
                                1. Selecciona la clase <span className="text-danger">*</span>
                            </label>
                            <select className="form-select"
                                    value={claseSeleccionada}
                                    onChange={(e) => manejarSeleccionClase(e.target.value)}>
                                <option value="">— Elige una clase —</option>
                                {clases.map((clase) => (
                                    <option key={clase.id_clase} value={clase.id_clase}>
                                        {clase.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Lista de alumnos */}
                        {claseSeleccionada && (
                            <div className="mb-4">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <label className="form-label fw-500 mb-0">
                                        2. Selecciona los alumnos <span className="text-danger">*</span>
                                    </label>
                                    {alumnos.length > 0 && (
                                        <button type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                style={{ borderRadius: 8, fontSize: 12 }}
                                                onClick={seleccionarTodos}>
                                            {alumnosSeleccionados.length === alumnos.length
                                                ? 'Deseleccionar todos'
                                                : 'Seleccionar todos'}
                                        </button>
                                    )}
                                </div>

                                {cargandoAlumnos ? (
                                    <div className="text-center py-3">
                                        <div className="spinner-border spinner-border-sm text-primary"></div>
                                    </div>
                                ) : alumnos.length === 0 ? (
                                    <div className="p-3 rounded text-center text-muted"
                                         style={{ background: '#f8f9fa', fontSize: 14 }}>
                                        Esta clase no tiene alumnos todavía.
                                    </div>
                                ) : (
                                    <div className="d-flex flex-column gap-2">
                                        {alumnos.map((alumno) => (
                                            <div key={alumno.id_usuario}
                                                 className="d-flex align-items-center gap-3 p-3 rounded"
                                                 style={{
                                                     border: `0.5px solid ${alumnosSeleccionados.includes(alumno.id_usuario) ? '#185FA5' : '#dee2e6'}`,
                                                     background: alumnosSeleccionados.includes(alumno.id_usuario) ? '#E6F1FB' : '#fff',
                                                     cursor: 'pointer',
                                                 }}
                                                 onClick={() => toggleAlumno(alumno.id_usuario)}>
                                                <input type="checkbox"
                                                       className="form-check-input mt-0"
                                                       checked={alumnosSeleccionados.includes(alumno.id_usuario)}
                                                       onChange={() => toggleAlumno(alumno.id_usuario)}
                                                       onClick={(e) => e.stopPropagation()} />
                                                <div style={{
                                                    width: 32, height: 32, borderRadius: '50%',
                                                    background: '#185FA5', color: '#fff',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontSize: 13, fontWeight: 500, flexShrink: 0,
                                                }}>
                                                    {alumno.usuario.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: 14, fontWeight: 500 }}>{alumno.usuario}</div>
                                                    <div style={{ fontSize: 12, color: '#6c757d' }}>{alumno.email}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Fecha límite */}
                        {claseSeleccionada && alumnos.length > 0 && (
                            <div className="mb-4">
                                <label className="form-label fw-500">3. Fecha límite (opcional)</label>
                                <input type="datetime-local"
                                       className="form-control"
                                       value={fechaLimite}
                                       onChange={(e) => setFechaLimite(e.target.value)} />
                                <div className="form-text">
                                    Si no estableces fecha límite el test estará disponible indefinidamente.
                                </div>
                            </div>
                        )}

                        <div className="d-flex gap-2 justify-content-end">
                            <Link href="/profesor/tests"
                                  className="btn btn-outline-secondary" style={{ borderRadius: 8 }}>
                                Cancelar
                            </Link>
                            <button type="submit" className="btn btn-primary"
                                    style={{ borderRadius: 8 }}
                                    disabled={guardando || alumnosSeleccionados.length === 0}>
                                {guardando
                                    ? 'Asignando...'
                                    : `Asignar a ${alumnosSeleccionados.length} alumno(s)`}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}