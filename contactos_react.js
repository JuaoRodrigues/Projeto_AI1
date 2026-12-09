'use strict';

const CHAVE_STORAGE = 'contactosZoo';

function carregarMensagens() {
    try {
        const guardado = localStorage.getItem(CHAVE_STORAGE);
        return guardado ? JSON.parse(guardado) : [];
    } catch (e) {
        return [];
    }
}

// aaa
function InfoZoo() {
    return React.createElement(
        'div',
        { className: 'caixa-info' },
        React.createElement('h3', null, 'Informações Úteis'),
        React.createElement(
            'dl',
            null,
            React.createElement('dt', null, 'Telefone'),
            React.createElement('dd', null, '+351 217 232 915'),
            React.createElement('dt', null, 'Email'),
            React.createElement('dd', null, 'geral@zoojoncela.pt'),
            React.createElement('dt', null, 'Horário'),
            React.createElement('dd', null, 'Todos os dias: 10h00 – 19h00')
        )
    );
}

function ItemMensagem(props) {
    return React.createElement(
        'li',
        null,
        React.createElement('strong', null, props.assunto),
        React.createElement('span', null, props.nome + ' (' + props.email + ')'),
        React.createElement('p', null, props.mensagem),
        React.createElement('small', null, props.dataEnvio)
    );
}

class PaginaContactos extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            nome: '',
            email: '',
            telefone: '',
            assunto: '',
            mensagem: '',
            erros: {},
            enviado: false,
            mensagensGuardadas: carregarMensagens()
        };
    }

    atualizarCampo(evento) {
        const campo = evento.target.name;
        const valor = evento.target.value;
        const novosErros = Object.assign({}, this.state.erros);
        delete novosErros[campo];

        const novoEstado = {
            erros: novosErros,
            enviado: false
        };
        novoEstado[campo] = valor;

        this.setState(novoEstado);
    }

    validarFormulario() {
        const erros = {};
        const nomeLimpo = this.state.nome.trim();
        const emailLimpo = this.state.email.trim();
        const telefoneLimpo = this.state.telefone.replace(/\s+/g, '');
        const mensagemLimpa = this.state.mensagem.trim();

        const regexNome = /^[A-Za-zÀ-ÿ\s'-]{2,}$/;
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        const regexTelefone = /^[0-9]{9}$/;

        if (!nomeLimpo) {
            erros.nome = 'O nome é obrigatório.';
        } else if (!regexNome.test(nomeLimpo)) {
            erros.nome = 'O nome deve ter pelo menos 2 letras e sem números ou símbolos.';
        }

        if (!emailLimpo) {
            erros.email = 'O email é obrigatório.';
        } else if (!regexEmail.test(emailLimpo)) {
            erros.email = 'Introduza um email válido (ex: nome@dominio.pt).';
        }

        if (!telefoneLimpo) {
            erros.telefone = 'O telefone é obrigatório.';
        } else if (!regexTelefone.test(telefoneLimpo)) {
            erros.telefone = 'O telefone deve ter exatamente 9 dígitos.';
        }

        if (!this.state.assunto) {
            erros.assunto = 'Selecione um assunto.';
        }

        if (!mensagemLimpa) {
            erros.mensagem = 'A mensagem é obrigatória.';
        } else if (mensagemLimpa.length < 10) {
            erros.mensagem = 'A mensagem deve ter pelo menos 10 caracteres.';
        }

        return erros;
    }

    submeterFormulario(evento) {
        evento.preventDefault();
        const erros = this.validarFormulario();

        if (Object.keys(erros).length > 0) {
            this.setState({ erros: erros, enviado: false });
            return;
        }

        const novoRegisto = {
            id: Date.now(),
            nome: this.state.nome.trim(),
            email: this.state.email.trim(),
            telefone: this.state.telefone.replace(/\s+/g, ''),
            assunto: this.state.assunto,
            mensagem: this.state.mensagem.trim(),
            dataEnvio: new Date().toLocaleString('pt-PT')
        };

        const listaAtualizada = [novoRegisto].concat(this.state.mensagensGuardadas);
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(listaAtualizada));

        this.setState({
            nome: '',
            email: '',
            telefone: '',
            assunto: '',
            mensagem: '',
            erros: {},
            enviado: true,
            mensagensGuardadas: listaAtualizada
        });
    }

    limparHistorico() {
        localStorage.removeItem(CHAVE_STORAGE);
        this.setState({ mensagensGuardadas: [] });
    }

    criarMensagemErro(campo) {
        if (!this.state.erros[campo]) {
            return null;
        }
        return React.createElement('span', { className: 'mensagem-erro' }, this.state.erros[campo]);
    }

    render() {
        const mensagens = this.state.mensagensGuardadas;

        const alertaSucesso = this.state.enviado
            ? React.createElement(
                'div',
                { className: 'alerta-sucesso' },
                'Mensagem enviada e guardada com sucesso.'
            )
            : null;

        const botaoLimpar = mensagens.length > 0
            ? React.createElement(
                'button',
                {
                    type: 'button',
                    className: 'botao-limpar',
                    onClick: () => this.limparHistorico()
                },
                'Limpar'
            )
            : null;

        const conteudoHistorico = mensagens.length === 0
            ? React.createElement(
                'p',
                { className: 'sem-mensagens' },
                'Ainda não existem mensagens guardadas neste navegador.'
            )
            : React.createElement(
                'ul',
                { className: 'lista-guardadas' },
                mensagens.map((item) =>
                    React.createElement(ItemMensagem, {
                        key: item.id,
                        assunto: item.assunto,
                        nome: item.nome,
                        email: item.email,
                        mensagem: item.mensagem,
                        dataEnvio: item.dataEnvio
                    })
                )
            );

        return React.createElement(
            'div',
            { className: 'layout-contactos' },
            React.createElement(
                'div',
                { className: 'cartao-formulario' },
                React.createElement('h3', null, 'Envie-nos uma mensagem'),
                alertaSucesso,
                React.createElement(
                    'form',
                    {
                        onSubmit: (e) => this.submeterFormulario(e),
                        noValidate: true
                    },
                    React.createElement(
                        'div',
                        { className: 'campo-grupo' },
                        React.createElement('label', { htmlFor: 'nome' }, 'Nome Completo *'),
                        React.createElement('input', {
                            id: 'nome',
                            name: 'nome',
                            type: 'text',
                            value: this.state.nome,
                            onChange: (e) => this.atualizarCampo(e),
                            className: this.state.erros.nome ? 'input-erro' : '',
                            placeholder: 'Ex: Maria Silva'
                        }),
                        this.criarMensagemErro('nome')
                    ),
                    React.createElement(
                        'div',
                        { className: 'linha-dupla' },
                        React.createElement(
                            'div',
                            { className: 'campo-grupo' },
                            React.createElement('label', { htmlFor: 'email' }, 'Email *'),
                            React.createElement('input', {
                                id: 'email',
                                name: 'email',
                                type: 'email',
                                value: this.state.email,
                                onChange: (e) => this.atualizarCampo(e),
                                className: this.state.erros.email ? 'input-erro' : '',
                                placeholder: 'exemplo@email.pt'
                            }),
                            this.criarMensagemErro('email')
                        ),
                        React.createElement(
                            'div',
                            { className: 'campo-grupo' },
                            React.createElement('label', { htmlFor: 'telefone' }, 'Telefone *'),
                            React.createElement('input', {
                                id: 'telefone',
                                name: 'telefone',
                                type: 'tel',
                                value: this.state.telefone,
                                onChange: (e) => this.atualizarCampo(e),
                                className: this.state.erros.telefone ? 'input-erro' : '',
                                placeholder: '912345678'
                            }),
                            this.criarMensagemErro('telefone')
                        )
                    ),
                    React.createElement(
                        'div',
                        { className: 'campo-grupo' },
                        React.createElement('label', { htmlFor: 'assunto' }, 'Assunto *'),
                        React.createElement(
                            'select',
                            {
                                id: 'assunto',
                                name: 'assunto',
                                value: this.state.assunto,
                                onChange: (e) => this.atualizarCampo(e),
                                className: this.state.erros.assunto ? 'input-erro' : ''
                            },
                            React.createElement('option', { value: '' }, 'Selecione uma opção'),
                            React.createElement('option', { value: 'Bilhetes e Horários' }, 'Bilhetes e Horários'),
                            React.createElement('option', { value: 'Visitas de Estudo' }, 'Visitas de Estudo'),
                            React.createElement('option', { value: 'Animais e Conservação' }, 'Animais e Conservação'),
                            React.createElement('option', { value: 'Outro' }, 'Outro')
                        ),
                        this.criarMensagemErro('assunto')
                    ),
                    React.createElement(
                        'div',
                        { className: 'campo-grupo' },
                        React.createElement('label', { htmlFor: 'mensagem' }, 'Mensagem *'),
                        React.createElement('textarea', {
                            id: 'mensagem',
                            name: 'mensagem',
                            rows: 5,
                            value: this.state.mensagem,
                            onChange: (e) => this.atualizarCampo(e),
                            className: this.state.erros.mensagem ? 'input-erro' : '',
                            placeholder: 'Escreva a sua mensagem (mínimo 10 caracteres)...'
                        }),
                        this.criarMensagemErro('mensagem')
                    ),
                    React.createElement(
                        'button',
                        { type: 'submit', className: 'botao-enviar' },
                        'Submeter Mensagem'
                    )
                )
            ),
            React.createElement(
                'aside',
                { className: 'lateral-contactos' },
                React.createElement(InfoZoo, null),
                React.createElement(
                    'div',
                    { className: 'caixa-historico' },
                    React.createElement(
                        'div',
                        { className: 'topo-historico' },
                        React.createElement('h3', null, 'Mensagens Guardadas (' + mensagens.length + ')'),
                        botaoLimpar
                    ),
                    conteudoHistorico
                )
            )
        );
    }
}

ReactDOM.render(
    React.createElement(PaginaContactos, null),
    document.getElementById('root-contactos')
);