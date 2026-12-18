/* WebMCP: three read-only tools for AI agents (navigator.modelContext). Shared by / and /desktop/. */
    (function () {
        'use strict';

        var SITE = 'https://namankhater.com';
        var EMAIL = 'naman22khater@gmail.com';

        var RESUME = {
            name: 'Naman Khater',
            title: 'Full-Stack Software Engineer',
            location: 'Mumbai, India',
            url: SITE + '/resume/',
            summary: 'Full-stack software engineer with 3.5+ years building scalable enterprise applications at GEP Worldwide. Ships generative-AI features to production. Author of 3 VS Code extensions with 280+ installs.',
            experience: [
                { role: 'Software Engineer', company: 'GEP Worldwide', location: 'Navi Mumbai', start: '2023-06', end: null,
                  highlights: ['Config-driven UI generator in Angular and ASP.NET that renders module screens from declarative configurations; about 30% faster feature development across 15+ modules', 'Owned the full development lifecycle, architecture to deployment, of config-driven platform modules; about 20% scalability improvement', 'RAG pipeline with embedding-based semantic search, built with the generative-AI team; about 40% efficiency gain for end users', 'Asynchronous worker queues replacing synchronous batch jobs, plus query tuning in legacy modules; about 40% faster bulk processing'] },
                { role: 'Software Engineer Intern', company: 'GEP Worldwide', location: 'Mumbai', start: '2022-05', end: '2022-07',
                  highlights: ['UI/UX and automated API testing with React, Node.js and Cypress; 30% less manual QA'] },
                { role: 'Junior Developer', company: 'Developer Student Clubs, NIT Surat', location: 'Surat', start: '2020-06', end: '2021-06',
                  highlights: ['Built web applications and mentored peers in JavaScript'] }
            ],
            education: [{ degree: 'B.Tech, Computer Science and Engineering', school: 'Sardar Vallabhbhai National Institute of Technology (SVNIT), Surat', start: 2019, end: 2023 }],
            skills: {
                languages: ['TypeScript', 'JavaScript', 'C#', 'Python', 'Java', 'C', 'SQL'],
                frontend: ['Angular', 'React', 'Next.js', 'Tailwind CSS'],
                backend: ['Node.js', '.NET', 'ASP.NET', 'Django', 'Spring Boot', 'REST', 'GraphQL'],
                dataAndCloud: ['PostgreSQL', 'MongoDB', 'SQL Server', 'Redis', 'Kafka', 'AWS', 'Azure'],
                devops: ['Docker', 'Kubernetes', 'Jenkins', 'GitHub Actions'],
                ai: ['LLM APIs', 'Generative-AI integration', 'Model Context Protocol (MCP)', 'WebMCP']
            }
        };

        var PROJECTS = [
            { name: 'ECIP — Enterprise Code Intelligence Platform', type: 'platform', status: 'active, private source', years: '2025–present',
              summary: '8 TypeScript microservices that index 50+ repositories and serve branch-aware code context to GitHub Copilot, Cursor and Claude Code over MCP. 475 ms p95 retrieval, 1,434+ unit tests.',
              stack: ['TypeScript', 'Node.js', 'PostgreSQL', 'pgvector', 'Redis', 'Kafka', 'Tree-sitter', 'Voyage AI', 'Docker', 'Kubernetes'],
              url: SITE + '/projects/ecip/' },
            { name: 'WireUp', type: 'application', status: 'active, no public link yet', years: '2026',
              summary: 'System design practice with a React Flow canvas and 3-layer grading: structural checks, rubric assertions, then Claude. Built with a multi-agent Claude Code workflow: planning, architecture, review and QA agents coordinated through shared task files.',
              stack: ['TypeScript', 'Fastify', 'PostgreSQL', 'Drizzle', 'Redis', 'BullMQ', 'Vitest'] },
            { name: 'MongoDB Architect', type: 'VS Code extension', installs: '197+',
              summary: 'Visual MongoDB schema modeler with export to Mongoose, TypeScript and JSON Schema.',
              url: 'https://marketplace.visualstudio.com/items?itemName=Naman09Khater.mongodb-architect',
              source: 'https://github.com/MadMaxINDIAN/mongodb-architect' },
            { name: 'Data Format Converter', type: 'VS Code extension', installs: '49+',
              summary: 'JSON, XML and YAML conversion inside VS Code.',
              url: 'https://marketplace.visualstudio.com/items?itemName=Naman09Khater.data-converter-vscode' },
            { name: 'JSON Mapper', type: 'VS Code extension', installs: '34+',
              summary: 'Visual JSON transformation with 20+ built-in functions.',
              url: 'https://marketplace.visualstudio.com/items?itemName=Naman09Khater.json-mapper-vscode' },
            { name: 'E-commerce platform', type: 'application', status: 'private',
              summary: 'Modular full-stack e-commerce starter with payments; 50% faster project setup.',
              stack: ['React', 'Next.js', 'Node.js', 'MongoDB', 'Docker'] },
            { name: 'Loan management software', type: 'application', status: 'private',
              summary: 'Lending operations app; 70% less manual tracking, 60% fewer data-entry errors.',
              stack: ['Angular', 'Node.js', 'MongoDB', 'AWS'] }
        ];

        function result(obj) {
            return { content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] };
        }

        var TOOLS = [
            {
                name: 'get_resume',
                description: "Get Naman Khater's resume as structured data: summary, experience, education and skills. Optionally return one section only.",
                inputSchema: {
                    type: 'object',
                    properties: {
                        section: { type: 'string', enum: ['all', 'summary', 'experience', 'education', 'skills'], description: 'Section to return. Defaults to all.' }
                    },
                    additionalProperties: false
                },
                annotations: { readOnlyHint: true },
                execute: function (input) {
                    var section = (input && input.section) || 'all';
                    if (section === 'all') return result(RESUME);
                    var out = { name: RESUME.name, url: RESUME.url };
                    out[section] = RESUME[section];
                    return result(out);
                }
            },
            {
                name: 'list_projects',
                description: "List Naman Khater's projects (ECIP, VS Code extensions, applications) with a summary, stack, install counts and links.",
                inputSchema: { type: 'object', properties: {}, additionalProperties: false },
                annotations: { readOnlyHint: true },
                execute: function () { return result(PROJECTS); }
            },
            {
                name: 'contact',
                description: 'Get ways to contact Naman Khater. If a message is given, also returns a ready-to-send mailto: link for the user to open. This tool never sends anything itself.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        message: { type: 'string', description: 'Message body for the email draft.' },
                        subject: { type: 'string', description: 'Email subject. Defaults to "Hello from namankhater.com".' },
                        sender_name: { type: 'string', description: "The sender's name, added to the signature." }
                    },
                    additionalProperties: false
                },
                annotations: { readOnlyHint: true },
                execute: function (input) {
                    input = input || {};
                    var out = {
                        email: EMAIL,
                        linkedin: 'https://www.linkedin.com/in/naman-22-khater/',
                        github: 'https://github.com/MadMaxINDIAN',
                        preferred: 'email'
                    };
                    if (input.message) {
                        var body = input.message + (input.sender_name ? '\n\n— ' + input.sender_name : '');
                        out.mailto = 'mailto:' + EMAIL +
                            '?subject=' + encodeURIComponent(input.subject || 'Hello from namankhater.com') +
                            '&body=' + encodeURIComponent(body);
                        out.note = 'Open the mailto link to send. Nothing has been sent.';
                    }
                    return result(out);
                }
            }
        ];

        // ── Register ──────────────────────────────────────────────────────────
        var native = 'modelContext' in navigator && !!navigator.modelContext;
        var registered = [];
        var errors = [];

        if (!native) {
            // Polyfill: same shape as the native API, plus helpers for testing in the console.
            var store = {};
            navigator.modelContext = {
                registerTool: function (def) { store[def.name] = def; },
                provideContext: function (ctx) { (ctx.tools || []).forEach(function (t) { store[t.name] = t; }); },
                listTools: function () { return Object.keys(store); },
                callTool: function (name, input) {
                    if (!store[name]) throw new Error('Unknown tool: ' + name);
                    return store[name].execute(input || {});
                },
                polyfill: true
            };
        }

        var mc = navigator.modelContext;
        try {
            if (typeof mc.registerTool === 'function') {
                TOOLS.forEach(function (tool) {
                    try {
                        var r = mc.registerTool(tool);
                        if (r && typeof r.then === 'function') {
                            r.catch(function (e) { errors.push(tool.name + ': ' + (e && e.message || e)); render(); });
                        }
                        registered.push(tool.name);
                    } catch (e) {
                        errors.push(tool.name + ': ' + (e && e.message || e));
                    }
                });
            } else if (typeof mc.provideContext === 'function') {
                mc.provideContext({ tools: TOOLS });
                registered = TOOLS.map(function (t) { return t.name; });
            } else {
                errors.push('navigator.modelContext has no registerTool or provideContext');
            }
        } catch (e) {
            errors.push(e && e.message || String(e));
        }

        // ── Show the result in the desktop terminal ───────────────────────────
        function render() {
            var status = document.getElementById('webmcp-status-line');
            var sample = document.getElementById('webmcp-sample-line');
            if (!status) return;
            if (registered.length) {
                status.textContent = '✓ ' + registered.length + ' tools registered (' + (native ? 'native WebMCP' : 'polyfill') + '): ' + registered.join(', ');
                status.style.color = 'var(--green)';
            } else {
                status.textContent = '✗ WebMCP tools not registered';
                status.style.color = 'var(--pink)';
            }
            if (sample) {
                if (errors.length) {
                    sample.textContent = '  error: ' + errors.join('; ');
                    sample.style.color = 'var(--pink)';
                } else {
                    var projects = JSON.parse(TOOLS[1].execute({}).content[0].text);
                    sample.textContent = '$ list_projects() → ' + projects.length + ' projects: ' +
                        projects.slice(0, 3).map(function (p) { return p.name.split(' — ')[0]; }).join(', ') + ', …';
                }
            }
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', render);
        } else {
            render();
        }
    })();
    
