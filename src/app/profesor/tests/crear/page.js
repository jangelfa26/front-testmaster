'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearTest } from '@/servicios/api';
import Link from 'next/link';

export default function PaginaCrearTest() {
    const router = useRouter();
    const [formulario, setFormulario] = useState({
        titulo:                  '',
        descripcion:             '',
        formato:                 'digital',
        tipo:                    'examen',
        tiempo_limite_segundos:  '',
        randomizar_preguntas:    false,
        randomizar_opciones:     false,
    });
    const [error, setError]       = useState('');
    const [guardando, setGuardando] = useState(false);

    const manejarCambio = (e) => {
        const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormulario({ ...formulario, [e.target.name]: valor });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        setError('');
        setGuardando(true);
        try {
            const datos = {
                titulo:       formulario.titulo,
                descripcion:  formulario.descripcion,
                formato:      'digital',
                tipo:         formulario.tipo,
                randomizar_preguntas: formulario.randomizar_preguntas,
                randomizar_opciones:  formulario.randomizar_opciones,
            };
            if (formulario.formato === 'digital' && formulario.tipo === 'examen' && formulario.tiempo_limite_segundos) {
                datos.tiempo_limite_segundos = parseInt(formulario.tiempo_limite_segundos) * 60;
            }
            const respuesta = await crearTest(datos);
            const idTestNuevo = respuesta.data.datos.id_test;

            if (formulario.formato === 'digital') {
                router.push(`/profesor/tests/${idTestNuevo}/preguntas`);
            } else {
                router.push('/profesor/tests');
            }
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al crear el test.');
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: 640 }}>
            <div className="d-flex align-items-center gap-3 mb-4">
                <Link href="/profesor/tests" className="btn btn-sm btn-outline-secondary" style={{ borderRadius: 8 }}>
                    <i className="bi bi-arrow-left"></i>
                </Link>
                <h2 className="mb-0" style={{ fontWeight: 500 }}>Nuevo test</h2>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card border-0 shadow-sm" style={{ borderRadius: 12 }}>
                <div className="card-body p-4">
                    <form onSubmit={manejarEnvio}>
                        <div className="mb-3">
                            <label className="form-label">Título <span className="text-danger">*</span></label>
                            <input type="text" name="titulo" className="form-control"
                                   placeholder="Ej: Examen Tema 3 — Ortografía"
                                   value={formulario.titulo}
                                   onChange={manejarCambio} required />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Descripción</label>
                            <textarea name="descripcion" className="form-control" rows={2}
                                      placeholder="Descripción opcional..."
                                      value={formulario.descripcion}
                                      onChange={manejarCambio} />
                        </div>

                        <div className="row g-3 mb-3">
                            <div>
                                <label className="form-label">Tipo <span className="text-danger">*</span></label>
                                <select name="tipo" className="form-select"
                                        value={formulario.tipo} onChange={manejarCambio}>
                                    <option value="examen">Examen</option>
                                    <option value="practica">Práctica</option>
                                </select>
                            </div>
                        </div>

                        {formulario.formato === 'digital' && formulario.tipo === 'examen' && (
                            <div className="mb-3">
                                <label className="form-label">Tiempo límite (minutos)</label>
                                <input type="number" name="tiempo_limite_segundos"
                                       className="form-control" min="1" max="300"
                                       placeholder="Dejar vacío para sin límite"
                                       value={formulario.tiempo_limite_segundos}
                                       onChange={manejarCambio} />
                                <div className="form-text">Solo para exámenes digitales.</div>
                            </div>
                        )}

                        {formulario.formato === 'digital' && (
                            <div className="mb-4 p-3 rounded" style={{ background: '#f8f9fa' }}>
                                <div className="form-check mb-2">
                                    <input className="form-check-input" type="checkbox"
                                           name="randomizar_preguntas" id="randomizarPreguntas"
                                           checked={formulario.randomizar_preguntas}
                                           onChange={manejarCambio} />
                                    <label className="form-check-label" htmlFor="randomizarPreguntas" style={{ fontSize: 14 }}>
                                        Aleatorizar orden de preguntas
                                    </label>
                                </div>
                                <div className="form-check">
                                    <input className="form-check-input" type="checkbox"
                                           name="randomizar_opciones" id="randomizarOpciones"
                                           checked={formulario.randomizar_opciones}
                                           onChange={manejarCambio} />
                                    <label className="form-check-label" htmlFor="randomizarOpciones" style={{ fontSize: 14 }}>
                                        Aleatorizar orden de opciones
                                    </label>
                                </div>
                            </div>
                        )}

                        <div className="d-flex gap-2 justify-content-end">
                            <Link href="/profesor/tests"
                                  className="btn btn-outline-secondary" style={{ borderRadius: 8 }}>
                                Cancelar
                            </Link>
                            <button type="submit" className="btn btn-primary"
                                    style={{ borderRadius: 8 }} disabled={guardando}>
                                {guardando ? 'Creando...' : formulario.formato === 'digital' ? 'Crear y añadir preguntas →' : 'Crear test'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}