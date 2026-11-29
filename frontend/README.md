
# Sistema de Locação de Veículos

## Identificação

- Aluno: SEU NOME COMPLETO
- Curso: Ciência da Computação
- Instituição: PUC Goiás

## Descrição

Sistema web desenvolvido para gerenciar uma locadora de veículos, permitindo o controle da frota, dos clientes, das manutenções e de todo o processo de locação, desde a retirada até a devolução do veículo.

## Tecnologias utilizadas

- React
- TypeScript
- Vite
- Bootstrap
- Bootstrap Icons
- React Router DOM
- JSON Server
- Fetch API
- Git e GitHub

## Funcionalidades

- Cadastro, edição, listagem e exclusão de marcas.
- Gerenciamento de categorias e valores das diárias.
- Cadastro de modelos e veículos.
- Controle de disponibilidade dos veículos.
- Cadastro de clientes.
- Registro e histórico de manutenções.
- Registro de locações.
- Cálculo automático do valor da locação.
- Geração automática de contratos.
- Vistorias de retirada e devolução.
- Registro de pagamentos.
- Emissão simulada de notas fiscais.
- Consulta e filtragem de locações.
- Validação de formulários e tratamento de erros.

## Estrutura do projeto

- `components`: componentes reutilizáveis da interface.
- `models`: interfaces e tipos das entidades.
- `pages`: páginas e funcionalidades do sistema.
- `service`: comunicação com a API.
- `routers`: configuração das rotas.
- `db.json`: banco de dados simulado.

## Como executar o projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/GabrielAlves625/locadora-veiculos.git
```

### 2. Acessar a pasta do projeto

```bash
cd locadora-veiculos/frontend
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Iniciar o JSON Server

No primeiro terminal:

```bash
npm run server
```

API disponível em: http://localhost:3001

### 5. Iniciar a aplicação React

Em outro terminal, na mesma pasta:

```bash
npm run dev
```

Aplicação disponível em: http://localhost:5173

Os dois terminais devem permanecer em execução durante a utilização do sistema.

## Interface

A interface foi desenvolvida com Bootstrap, utilizando como referência os exemplos oficiais Dashboard e Heroes.

- Dashboard: https://getbootstrap.com/docs/5.3/examples/dashboard/
- Heroes: https://getbootstrap.com/docs/5.3/examples/heroes/

## Telas do sistema

### Página inicial

![Página inicial](prints/inicio.png)

### Listagem de veículos

![Veículos](prints/veiculos.png)

### Listagem de clientes

![Clientes](prints/cliente.png)

### Histórico de manutenções

![Manutenções](prints/manutencao.png)

### Listagem de locações

![Locações](prints/locacoes.png)

### Formulário de nova locação

![Nova locação](prints/nova-locacao.png)

### Detalhes da locação

![Detalhes da locação](prints/detalhes-locacao.png)
