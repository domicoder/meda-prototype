window.Meda = window.Meda || {};

Meda.STORAGE_KEY = 'meda-prototype-v1';

Meda.createSeedData = function createSeedData() {
    const today = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const isoDate = (offsetDays) => {
        const d = new Date(today);
        d.setDate(d.getDate() + offsetDays);
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    };

    const subjects = [
        {
            id: 'programacion-i',
            name: 'Programación I',
            description:
                'Fundamentos de programación, variables, control de flujo y funciones.',
            modalities: ['virtual', 'presencial'],
            area: 'programacion',
        },
        {
            id: 'programacion-ii',
            name: 'Programación II',
            description:
                'POO, estructuras, manejo de excepciones y práctica con proyectos.',
            modalities: ['virtual', 'presencial'],
            area: 'programacion',
        },
        {
            id: 'base-de-datos',
            name: 'Base de Datos',
            description:
                'Modelo relacional, SQL, normalización e integridad de datos.',
            modalities: ['virtual', 'presencial'],
            area: 'datos',
        },
        {
            id: 'calculo-i',
            name: 'Cálculo I',
            description: 'Límites, derivadas e introducción a integrales.',
            modalities: ['virtual', 'presencial'],
            area: 'matematica',
        },
        {
            id: 'matematica-discreta',
            name: 'Matemática Discreta',
            description: 'Lógica, conjuntos, grafos y demostraciones.',
            modalities: ['virtual'],
            area: 'matematica',
        },
        {
            id: 'estructuras-de-datos',
            name: 'Estructuras de Datos',
            description: 'Listas, pilas, colas, árboles y complejidad básica.',
            modalities: ['virtual', 'presencial'],
            area: 'programacion',
        },
        {
            id: 'redes-de-computadoras',
            name: 'Redes de Computadoras',
            description: 'Modelo OSI/TCP-IP, direccionamiento y protocolos.',
            modalities: ['virtual', 'presencial'],
            area: 'infraestructura',
        },
        {
            id: 'ingenieria-de-software',
            name: 'Ingeniería de Software',
            description: 'Ciclo de vida, requisitos, diseño y calidad.',
            modalities: ['virtual', 'presencial'],
            area: 'software',
        },
    ];

    const mentors = [
        {
            id: 'mentor-a',
            code: 'Mentor A',
            initials: 'MA',
            description:
                'Explica con ejemplos prácticos y ejercicios guiados. Ideal si estás empezando en programación.',
            subjects: [
                'programacion-i',
                'programacion-ii',
                'estructuras-de-datos',
            ],
            modalities: ['virtual', 'presencial'],
            teachingStyle: 'Ejemplos prácticos y práctica guiada',
            validated: true,
            academicLevel: 'Estudiante avanzado — 7.º cuatrimestre',
            sessionsCompleted: 42,
            availabilityPaused: false,
            maxSessionsPerWeek: 6,
            location: {
                campus: 'Campus UNICDA Central',
                building: 'Edificio de Ingeniería',
                room: 'Aula Lab 204',
                meetingPoint: 'Recepción del laboratorio de computación',
            },
        },
        {
            id: 'mentor-b',
            code: 'Mentor B',
            initials: 'MB',
            description:
                'Enfoque paso a paso para bases de datos y consultas SQL con casos reales.',
            subjects: ['base-de-datos', 'programacion-ii'],
            modalities: ['virtual', 'presencial'],
            teachingStyle: 'Resolución de problemas paso a paso',
            validated: true,
            academicLevel: 'Estudiante avanzado — 8.º cuatrimestre',
            sessionsCompleted: 35,
            availabilityPaused: false,
            maxSessionsPerWeek: 5,
            location: {
                campus: 'Campus UNICDA Central',
                building: 'Biblioteca',
                room: 'Sala de estudio 3',
                meetingPoint: 'Mostrador de referencia de la biblioteca',
            },
        },
        {
            id: 'mentor-c',
            code: 'Mentor C',
            initials: 'MC',
            description:
                'Acompaña en cálculo y matemática discreta con visualizaciones y demostraciones claras.',
            subjects: ['calculo-i', 'matematica-discreta'],
            modalities: ['virtual'],
            teachingStyle: 'Visualizaciones y explicación conceptual',
            validated: true,
            academicLevel: 'Estudiante avanzado — 6.º cuatrimestre',
            sessionsCompleted: 28,
            availabilityPaused: false,
            maxSessionsPerWeek: 4,
            location: null,
        },
        {
            id: 'mentor-d',
            code: 'Mentor D',
            initials: 'MD',
            description:
                'Especialista en redes: diagramas, laboratorio conceptual y preparación de exámenes.',
            subjects: ['redes-de-computadoras', 'estructuras-de-datos'],
            modalities: ['virtual', 'presencial'],
            teachingStyle: 'Diagramas y laboratorio conceptual',
            validated: true,
            academicLevel: 'Estudiante avanzado — 8.º cuatrimestre',
            sessionsCompleted: 19,
            availabilityPaused: false,
            maxSessionsPerWeek: 4,
            location: {
                campus: 'Campus UNICDA Central',
                building: 'Edificio de Ingeniería',
                room: 'Aula 112',
                meetingPoint: 'Punto de encuentro frente al aula 112',
            },
        },
        {
            id: 'mentor-e',
            code: 'Mentor E',
            initials: 'ME',
            description:
                'Guía en ingeniería de software: casos de uso, diagramas UML y buenas prácticas.',
            subjects: ['ingenieria-de-software', 'programacion-ii'],
            modalities: ['presencial', 'virtual'],
            teachingStyle: 'Casos de estudio y revisión de artefactos',
            validated: true,
            academicLevel: 'Estudiante avanzado — 9.º cuatrimestre',
            sessionsCompleted: 51,
            availabilityPaused: false,
            maxSessionsPerWeek: 5,
            location: {
                campus: 'Campus UNICDA Central',
                building: 'Edificio Administrativo',
                room: 'Sala de mentorías B',
                meetingPoint: 'Lobby del edificio administrativo',
            },
        },
        {
            id: 'mentor-f',
            code: 'Mentor F',
            initials: 'MF',
            description:
                'Apoyo integral en programación I y estructuras, con ritmo adaptable al aprendiz.',
            subjects: [
                'programacion-i',
                'estructuras-de-datos',
                'matematica-discreta',
            ],
            modalities: ['virtual'],
            teachingStyle: 'Ritmo adaptable y preguntas frecuentes',
            validated: true,
            academicLevel: 'Estudiante avanzado — 7.º cuatrimestre',
            sessionsCompleted: 23,
            availabilityPaused: true,
            maxSessionsPerWeek: 3,
            location: null,
        },
    ];

    const weekSlots = [
        { day: 1, start: '09:00', end: '10:00' },
        { day: 1, start: '15:00', end: '16:00' },
        { day: 2, start: '10:00', end: '11:00' },
        { day: 2, start: '16:00', end: '17:00' },
        { day: 3, start: '11:00', end: '12:00' },
        { day: 3, start: '14:00', end: '15:00' },
        { day: 4, start: '09:00', end: '10:00' },
        { day: 4, start: '17:00', end: '18:00' },
        { day: 5, start: '10:00', end: '11:00' },
        { day: 5, start: '13:00', end: '14:00' },
    ];

    const availability = {};
    mentors.forEach((m, idx) => {
        const slots = weekSlots
            .filter((_, i) => (i + idx) % 2 === 0 || (i + idx) % 3 === 0)
            .map((s, i) => ({
                id: `${m.id}-slot-${i}`,
                dayOfWeek: s.day,
                start: s.start,
                end: s.end,
                modality: m.modalities[i % m.modalities.length],
            }));
        availability[m.id] = {
            paused: m.availabilityPaused,
            maxSessionsPerWeek: m.maxSessionsPerWeek,
            slots,
        };
    });

    const requests = [
        {
            id: 'solicitud-001',
            learnerId: 'estudiante-a',
            learnerCode: 'Estudiante A',
            mentorId: 'mentor-a',
            subjectId: 'programacion-ii',
            topic: 'Herencia y polimorfismo en Java',
            level: 'basico',
            modality: 'virtual',
            date: isoDate(3),
            time: '15:00',
            duration: 60,
            notes: 'Tengo dudas con el override de métodos.',
            status: 'pendiente',
            createdAt: isoDate(-1),
            rejectionReason: null,
            history: [
                { at: isoDate(-1) + 'T10:00:00', text: 'Solicitud creada' },
            ],
        },
        {
            id: 'solicitud-002',
            learnerId: 'estudiante-a',
            learnerCode: 'Estudiante A',
            mentorId: 'mentor-b',
            subjectId: 'base-de-datos',
            topic: 'Joins y subconsultas SQL',
            level: 'intentado',
            modality: 'presencial',
            date: isoDate(5),
            time: '10:00',
            duration: 45,
            notes: '',
            status: 'aceptada',
            createdAt: isoDate(-3),
            rejectionReason: null,
            history: [
                { at: isoDate(-3) + 'T09:00:00', text: 'Solicitud creada' },
                {
                    at: isoDate(-2) + 'T14:00:00',
                    text: 'Solicitud aceptada por el mentor',
                },
            ],
        },
        {
            id: 'solicitud-003',
            learnerId: 'estudiante-a',
            learnerCode: 'Estudiante A',
            mentorId: 'mentor-c',
            subjectId: 'calculo-i',
            topic: 'Derivadas de funciones compuestas',
            level: 'comenzando',
            modality: 'virtual',
            date: isoDate(-7),
            time: '11:00',
            duration: 45,
            notes: '',
            status: 'completada',
            createdAt: isoDate(-14),
            rejectionReason: null,
            history: [
                { at: isoDate(-14) + 'T08:00:00', text: 'Solicitud creada' },
                { at: isoDate(-13) + 'T12:00:00', text: 'Solicitud aceptada' },
                { at: isoDate(-7) + 'T12:00:00', text: 'Mentoría completada' },
            ],
        },
    ];

    const sessions = [
        {
            id: 'mentoria-001',
            requestId: 'solicitud-002',
            learnerId: 'estudiante-a',
            learnerCode: 'Estudiante A',
            mentorId: 'mentor-b',
            subjectId: 'base-de-datos',
            topic: 'Joins y subconsultas SQL',
            modality: 'presencial',
            date: isoDate(5),
            time: '10:00',
            duration: 45,
            status: 'aceptada',
            location: {
                campus: 'Campus UNICDA Central',
                building: 'Biblioteca',
                room: 'Sala de estudio 3',
                meetingPoint: 'Mostrador de referencia de la biblioteca',
            },
            preparation:
                'Revisa los conceptos de INNER JOIN y LEFT JOIN. Prepara 2 consultas con las que tengas dudas.',
            history: [
                { at: isoDate(-2) + 'T14:00:00', text: 'Mentoría confirmada' },
            ],
        },
        {
            id: 'mentoria-002',
            requestId: 'solicitud-003',
            learnerId: 'estudiante-a',
            learnerCode: 'Estudiante A',
            mentorId: 'mentor-c',
            subjectId: 'calculo-i',
            topic: 'Derivadas de funciones compuestas',
            modality: 'virtual',
            date: isoDate(-7),
            time: '11:00',
            duration: 45,
            status: 'completada',
            location: null,
            preparation: 'Trae tus apuntes de la regla de la cadena.',
            history: [
                { at: isoDate(-7) + 'T12:00:00', text: 'Mentoría completada' },
            ],
        },
        {
            id: 'mentoria-003',
            requestId: null,
            learnerId: 'estudiante-b',
            learnerCode: 'Estudiante B',
            mentorId: 'mentor-a',
            subjectId: 'programacion-ii',
            topic: 'Colecciones y ArrayList',
            modality: 'virtual',
            date: isoDate(2),
            time: '15:00',
            duration: 60,
            status: 'aceptada',
            location: null,
            preparation: 'Ten abierto tu IDE y el enunciado del ejercicio.',
            history: [
                { at: isoDate(-1) + 'T16:00:00', text: 'Mentoría confirmada' },
            ],
        },
    ];

    const notifications = [
        {
            id: 'notif-1',
            text: 'Tu solicitud de Base de Datos fue aceptada.',
            read: false,
            at: isoDate(-2),
        },
    ];

    const faq = [
        {
            id: 'faq-1',
            q: '¿Qué es MEDA?',
            a: 'MEDA significa Mentorías Estudiantiles de Apoyo Académico. Es una plataforma institucional para conectar estudiantes que necesitan apoyo con mentores avanzados validados.',
        },
        {
            id: 'faq-2',
            q: '¿Qué es una mentoría?',
            a: 'Es una sesión académica breve (30, 45 o 60 minutos) entre un aprendiz y un mentor, de forma virtual o presencial, centrada en un tema específico.',
        },
        {
            id: 'faq-3',
            q: '¿Cómo solicito una mentoría?',
            a: 'Explora una materia, elige un mentor, selecciona modalidad, fecha y horario, indica el tema y envía la solicitud. Quedará pendiente hasta que el mentor la revise.',
        },
        {
            id: 'faq-4',
            q: '¿Cómo acepto una solicitud si soy mentor?',
            a: 'Entra al panel del mentor, abre Solicitudes, revisa el detalle y pulsa Aceptar. La mentoría se agregará a tu agenda.',
        },
        {
            id: 'faq-5',
            q: '¿Cuál es la diferencia entre virtual y presencial?',
            a: 'Virtual usa una sala conceptual dentro de MEDA. Presencial muestra campus, edificio, aula y punto de encuentro.',
        },
        {
            id: 'faq-6',
            q: '¿Qué significan los estados?',
            a: 'Pendiente: espera respuesta. Aceptada: confirmada. Rechazada: no aceptada. Cancelada: anulada. Completada: ya ocurrió.',
        },
        {
            id: 'faq-7',
            q: '¿Puedo cancelar una mentoría?',
            a: 'Sí. Desde el detalle puedes cancelar. Se pedirá confirmación antes de aplicar el cambio.',
        },
        {
            id: 'faq-8',
            q: '¿Cómo se protege mi privacidad?',
            a: 'En este prototipo los datos anónimos. En un sistema real se usarían cuentas institucionales y políticas de privacidad de UNICDA.',
        },
        {
            id: 'faq-9',
            q: '¿El acceso con EVA es real?',
            a: 'No. Este prototipo no utiliza credenciales reales ni se conecta con EVA. El acceso es una simulación para evaluación académica. Se espera que los estudiantes realicen el acceso con EVA para la implementación final.',
        },
        {
            id: 'faq-10',
            q: '¿La sala virtual usa cámara o micrófono?',
            a: 'No. La sala virtual es conceptual: no solicita cámara, micrófono ni servicios de videollamada reales.',
        },
    ];

    return {
        version: 1,
        session: {
            authenticated: false,
            role: null,
            userId: null,
            userCode: null,
        },
        subjects,
        mentors,
        availability,
        requests,
        sessions,
        notifications,
        faq,
        draftRequest: null,
        lastCreatedRequestId: null,
        preferences: {
            textSize: 'normal',
            highContrast: false,
            reduceMotion: false,
            density: 'comfortable',
            theme: 'light',
        },
        demo: {
            loading: false,
            error: false,
            offline: false,
            emptyLists: false,
        },
        ui: {
            connection: 'online',
        },
    };
};
