export type EstadoTurno = 'ABIERTO' | 'CERRADO';

export interface Turno {
  turnoId: number;
  cajaId: number;
  usuarioApertura: string;
  usuarioCierre: string | null;
  fechaApertura: string;
  fechaCierre: string | null;
  fondoInicial: number;
  estado: EstadoTurno;
  esCorteZ: boolean;
}

export type TurnoRequest = Omit<Turno, 'turnoId' | 'fechaApertura'>;
