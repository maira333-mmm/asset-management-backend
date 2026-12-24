--
-- PostgreSQL database dump
--

\restrict duKL4YxMbNK4LBVuUGpW9SYs2G5Tzab53tciyIgviJwkXPGYfOhQL2w4kQXoVRr

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: asset_assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asset_assignments (
    assignment_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    assigned_on date,
    returned_on date,
    asset_id uuid,
    employee_id uuid,
    assigned_by uuid
);


ALTER TABLE public.asset_assignments OWNER TO postgres;

--
-- Name: asset_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asset_categories (
    category_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    category_name character varying(100) NOT NULL,
    parent_id uuid,
    dept_id uuid
);


ALTER TABLE public.asset_categories OWNER TO postgres;

--
-- Name: asset_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asset_documents (
    doc_no character varying(100) NOT NULL,
    doc_type character varying(50),
    file_url character varying(255),
    asset_id uuid NOT NULL
);


ALTER TABLE public.asset_documents OWNER TO postgres;

--
-- Name: asset_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asset_requests (
    request_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    request_date date,
    status character varying(50),
    employee_id uuid,
    category_id uuid,
    reason text,
    manager_comment text,
    is_read boolean DEFAULT false,
    rm_comment text,
    received_at timestamp without time zone,
    in_use_at timestamp without time zone,
    cost numeric(12,2),
    quotes text,
    vendor_id uuid,
    estimated_amount numeric(12,2),
    vendor_name text,
    procurement_notes text,
    finance_comment text,
    rejected_by_role character varying(50),
    rejection_reason text,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.asset_requests OWNER TO postgres;

--
-- Name: asset_returns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asset_returns (
    return_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    return_date date,
    condition character varying(100),
    assignment_id uuid,
    status character varying(50) DEFAULT 'Pending'::character varying,
    manager_comment text,
    employee_id uuid,
    asset_id uuid,
    reason text,
    manager_action character varying(50),
    is_read boolean DEFAULT false,
    fine_applied_by uuid,
    fine_amount numeric(10,2) DEFAULT 0,
    fine_paid boolean DEFAULT false,
    rm_comment text
);


ALTER TABLE public.asset_returns OWNER TO postgres;

--
-- Name: asset_transfers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asset_transfers (
    transfer_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    transfer_date date,
    reason character varying(255),
    assignment_id uuid
);


ALTER TABLE public.asset_transfers OWNER TO postgres;

--
-- Name: assets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assets (
    asset_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    asset_tag character varying(100),
    serial_number character varying(100),
    status character varying(50),
    purchase_date date,
    category_id uuid,
    vendor_id uuid,
    location_id uuid,
    dept_id uuid
);


ALTER TABLE public.assets OWNER TO postgres;

--
-- Name: audits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audits (
    audit_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    audit_date date,
    findings text,
    asset_id uuid
);


ALTER TABLE public.audits OWNER TO postgres;

--
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    department_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    department_name character varying(100) NOT NULL,
    location_id uuid
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- Name: depreciation; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.depreciation (
    depreciation_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    rate numeric(5,2),
    value numeric(10,2),
    asset_id uuid
);


ALTER TABLE public.depreciation OWNER TO postgres;

--
-- Name: employees; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employees (
    employee_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(100) NOT NULL,
    contact character varying(50),
    department_id uuid,
    user_id uuid,
    manager_id uuid,
    cnic character varying(20),
    joining_date date,
    designation character varying(100),
    address text,
    emergency_contact character varying(50),
    asset_admin_id uuid
);


ALTER TABLE public.employees OWNER TO postgres;

--
-- Name: financial_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.financial_records (
    financial_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    amount numeric(10,2),
    transaction_type character varying(50),
    asset_id uuid
);


ALTER TABLE public.financial_records OWNER TO postgres;

--
-- Name: fines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fines (
    fine_id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    issued_by uuid,
    amount numeric(10,2) NOT NULL,
    reason text,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT fines_amount_check CHECK ((amount > (0)::numeric))
);


ALTER TABLE public.fines OWNER TO postgres;

--
-- Name: locations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.locations (
    location_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    building character varying(100),
    floor character varying(50),
    room character varying(50)
);


ALTER TABLE public.locations OWNER TO postgres;

--
-- Name: maintenance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.maintenance (
    maintenance_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    maintenance_date date,
    cost numeric(10,2),
    asset_id uuid
);


ALTER TABLE public.maintenance OWNER TO postgres;

--
-- Name: permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.permissions (
    permission_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    permission_name character varying(100) NOT NULL
);


ALTER TABLE public.permissions OWNER TO postgres;

--
-- Name: request_approvals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_approvals (
    approval_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    approval_status character varying(50),
    approved_on date,
    request_id uuid,
    approved_by uuid
);


ALTER TABLE public.request_approvals OWNER TO postgres;

--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_permissions (
    role_id uuid NOT NULL,
    permission_id uuid NOT NULL
);


ALTER TABLE public.role_permissions OWNER TO postgres;

--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    role_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    role_name character varying(100) NOT NULL
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: status_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.status_history (
    history_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    old_status character varying(50),
    new_status character varying(50),
    changed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    asset_id uuid
);


ALTER TABLE public.status_history OWNER TO postgres;

--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.subscriptions (
    subscription_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    license_key character varying(255),
    expiry_date date,
    asset_id uuid
);


ALTER TABLE public.subscriptions OWNER TO postgres;

--
-- Name: system_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_settings (
    id integer NOT NULL,
    primary_color character varying(20) DEFAULT '#1F3049'::character varying,
    accent_color character varying(20) DEFAULT '#C9A15B'::character varying,
    bg_color character varying(20) DEFAULT '#F4F5F7'::character varying,
    logo_url text,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    senior_approval_threshold numeric(12,2) DEFAULT 100000
);


ALTER TABLE public.system_settings OWNER TO postgres;

--
-- Name: system_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.system_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.system_settings_id_seq OWNER TO postgres;

--
-- Name: system_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.system_settings_id_seq OWNED BY public.system_settings.id;


--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_roles (
    user_id uuid NOT NULL,
    role_id uuid NOT NULL
);


ALTER TABLE public.user_roles OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    status character varying(50),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: vendors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendors (
    vendor_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    vendor_name character varying(100) NOT NULL,
    email character varying(255),
    phone character varying(50)
);


ALTER TABLE public.vendors OWNER TO postgres;

--
-- Name: warranties; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.warranties (
    warranty_id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    start_date date,
    end_date date,
    asset_id uuid
);


ALTER TABLE public.warranties OWNER TO postgres;

--
-- Name: system_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings ALTER COLUMN id SET DEFAULT nextval('public.system_settings_id_seq'::regclass);


--
-- Data for Name: asset_assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asset_assignments (assignment_id, assigned_on, returned_on, asset_id, employee_id, assigned_by) FROM stdin;
40a2d1d7-f494-4743-8e7b-721c0d625994	2026-12-24	\N	24372ce9-c86c-4156-865d-c7388508c5f0	77777777-7777-7777-7777-777777777777	6fcdc7b7-0064-4bfd-afaa-6ee4b4305e0d
b5eed96a-e688-47f3-826e-8588c2ebb6f8	2026-12-24	\N	4517bef7-6c72-47e2-800b-f8a133f4c8b7	4c9201fa-d729-4fce-953a-aecede829e3f	6fcdc7b7-0064-4bfd-afaa-6ee4b4305e0d
84b451b7-080f-45a3-8c16-a7d8cba0da6b	2026-12-24	\N	753cbd23-6a44-4616-a016-29aaf6c7b341	77777777-7777-7777-7777-777777777777	6fcdc7b7-0064-4bfd-afaa-6ee4b4305e0d
\.


--
-- Data for Name: asset_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asset_categories (category_id, category_name, parent_id, dept_id) FROM stdin;
c902be3d-353b-45f6-aebd-8976384a4f98	Electronics	\N	9558de8d-9fe3-4ae0-94dc-4f67230d9313
7770cf6b-667a-4f44-8a10-462902af60b3	IT Equipment	\N	9558de8d-9fe3-4ae0-94dc-4f67230d9313
61ca727b-5832-46d3-9cd0-49d91bbfb707	Software & Licenses	\N	9558de8d-9fe3-4ae0-94dc-4f67230d9313
80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	Laptop	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
4f8d627d-bfda-4751-a4f4-8ea0d31939ad	Monitors	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
c4280e6f-338a-461f-8f19-59750a33d7d9	Mouse	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
1e33d9a7-9723-4ea0-b0f1-a546b6946076	Keyboard	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
662885ee-77ae-48ba-ad33-8edc05601812	Charger	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
26dc178d-6963-4995-9780-06e4e0904290	Projector	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
90e2e186-dca9-43cc-babf-f08d5995b583	Printer	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
bbd25e7f-0814-4dd8-83bf-ffb40131b9b2	Furniture	\N	821d3afb-4f9a-4a02-9653-c06931f1a17a
d6f1a1df-e26f-4290-9dbe-df50fdfb5ca4	Stationery	\N	821d3afb-4f9a-4a02-9653-c06931f1a17a
27dc0557-7b60-48d1-99db-4fa56d3d527e	Chairs	bbd25e7f-0814-4dd8-83bf-ffb40131b9b2	821d3afb-4f9a-4a02-9653-c06931f1a17a
1bacb0ea-6003-466b-a220-229d9ec779f5	Desks	bbd25e7f-0814-4dd8-83bf-ffb40131b9b2	821d3afb-4f9a-4a02-9653-c06931f1a17a
75cd4464-fc5d-448e-9f56-00d09d9e2d33	Table	bbd25e7f-0814-4dd8-83bf-ffb40131b9b2	821d3afb-4f9a-4a02-9653-c06931f1a17a
199f1299-8d2c-4fba-8478-624bb4722c72	Cabinet	bbd25e7f-0814-4dd8-83bf-ffb40131b9b2	821d3afb-4f9a-4a02-9653-c06931f1a17a
1864cab3-3b7b-48f3-8a1e-e31d77451856	Locker	bbd25e7f-0814-4dd8-83bf-ffb40131b9b2	821d3afb-4f9a-4a02-9653-c06931f1a17a
9102cb74-3ef3-4cee-827a-978cb1ecddd6	Sofa	bbd25e7f-0814-4dd8-83bf-ffb40131b9b2	821d3afb-4f9a-4a02-9653-c06931f1a17a
5c0c448a-fd90-4dfb-aa4d-f3882bc8013b	Vehicles	\N	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
337676af-d5c1-45b0-bbdd-9c13583f0e68	Headphones	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
2d7f7bf5-3c34-4c80-9872-d081157a5245	Webcam	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
8a08ddfb-12d0-4543-b5a2-b5985e80541e	Docking Station	c902be3d-353b-45f6-aebd-8976384a4f98	9558de8d-9fe3-4ae0-94dc-4f67230d9313
429daed0-e367-4769-b957-748079f2c083	Router	7770cf6b-667a-4f44-8a10-462902af60b3	9558de8d-9fe3-4ae0-94dc-4f67230d9313
1adab26f-1200-4b8a-bcbe-280b027b3784	Switch	7770cf6b-667a-4f44-8a10-462902af60b3	9558de8d-9fe3-4ae0-94dc-4f67230d9313
cb3490a9-e5dc-4275-ba9a-90853837ac7d	Server	7770cf6b-667a-4f44-8a10-462902af60b3	9558de8d-9fe3-4ae0-94dc-4f67230d9313
51d06224-a8a3-400a-85bd-46712bcd7818	Firewall	7770cf6b-667a-4f44-8a10-462902af60b3	9558de8d-9fe3-4ae0-94dc-4f67230d9313
e4dd114f-9dab-41df-8589-da607919c63a	NAS	7770cf6b-667a-4f44-8a10-462902af60b3	9558de8d-9fe3-4ae0-94dc-4f67230d9313
c4e6dba2-ed43-43ab-95ca-b70e2242bd8d	Antivirus	61ca727b-5832-46d3-9cd0-49d91bbfb707	9558de8d-9fe3-4ae0-94dc-4f67230d9313
8d2f0549-3c98-418c-8ae3-b117237f79bb	Office Suite	61ca727b-5832-46d3-9cd0-49d91bbfb707	9558de8d-9fe3-4ae0-94dc-4f67230d9313
e648661c-7438-42de-9f6c-c924660d8246	Design Tool	61ca727b-5832-46d3-9cd0-49d91bbfb707	9558de8d-9fe3-4ae0-94dc-4f67230d9313
0e42fb75-a6ba-40fb-b70f-9c29aaec5ced	Cloud Subscription	61ca727b-5832-46d3-9cd0-49d91bbfb707	9558de8d-9fe3-4ae0-94dc-4f67230d9313
7fae7cc7-8178-49eb-8e0b-1ede4c8ff08f	Pen	d6f1a1df-e26f-4290-9dbe-df50fdfb5ca4	821d3afb-4f9a-4a02-9653-c06931f1a17a
f4d6cd7f-2cec-4c09-9c8b-c145fa57ce97	Notebook	d6f1a1df-e26f-4290-9dbe-df50fdfb5ca4	821d3afb-4f9a-4a02-9653-c06931f1a17a
af919fb8-ece4-469d-af69-6b7ddbfb850e	Paper Ream	d6f1a1df-e26f-4290-9dbe-df50fdfb5ca4	821d3afb-4f9a-4a02-9653-c06931f1a17a
c8d929fe-4f24-4401-86ee-49f35f25b005	Stapler	d6f1a1df-e26f-4290-9dbe-df50fdfb5ca4	821d3afb-4f9a-4a02-9653-c06931f1a17a
e619f86c-92fa-4a30-a4fc-c081eed6beaa	File Folder	d6f1a1df-e26f-4290-9dbe-df50fdfb5ca4	821d3afb-4f9a-4a02-9653-c06931f1a17a
ef064446-9deb-426e-aad6-d08c1738de81	Car	5c0c448a-fd90-4dfb-aa4d-f3882bc8013b	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
cc531c75-1ea0-4aab-86d1-11fa817371f8	Van	5c0c448a-fd90-4dfb-aa4d-f3882bc8013b	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
971028f0-1230-4430-a05d-b2ba26c7683c	Motorbike	5c0c448a-fd90-4dfb-aa4d-f3882bc8013b	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
764ce6fd-8f9f-46c5-a956-90aa4d825f1e	Truck	5c0c448a-fd90-4dfb-aa4d-f3882bc8013b	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
\.


--
-- Data for Name: asset_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asset_documents (doc_no, doc_type, file_url, asset_id) FROM stdin;
\.


--
-- Data for Name: asset_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asset_requests (request_id, request_date, status, employee_id, category_id, reason, manager_comment, is_read, rm_comment, received_at, in_use_at, cost, quotes, vendor_id, estimated_amount, vendor_name, procurement_notes, finance_comment, rejected_by_role, rejection_reason, updated_at) FROM stdin;
2d729739-4314-4d3d-95df-bd5b66e63a42	2026-12-24	Rejected	4c9201fa-d729-4fce-953a-aecede829e3f	c4e6dba2-ed43-43ab-95ca-b70e2242bd8d	needed	not required\n	t	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-12-24 13:20:03.217632
3e9a0216-7d4c-4c19-88f3-3e939f6a48c5	2026-12-24	In_Use	4c9201fa-d729-4fce-953a-aecede829e3f	337676af-d5c1-45b0-bbdd-9c13583f0e68	needed	Approved by Manager for Headphones (Request #3e9a0216-7d4c-4c19-88f3-3e939f6a48c5). Forwarded to Asset Admin.	f	Assigned by Asset Admin	2026-12-24 13:31:51.673628	2026-12-24 13:31:51.673628	5000.00	\N	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	\N	\N	\N	\N	\N	\N	2026-12-24 13:20:26.593506
a0e10126-e941-4eb8-89ff-bbf0a962acf7	2026-12-24	Assigned	77777777-7777-7777-7777-777777777777	1864cab3-3b7b-48f3-8a1e-e31d77451856	needed	Auto-forwarded to Asset Admin (Request by Manager).	f	Assigned by Asset Admin	\N	\N	55000.00	\N	1002d7c3-fafc-41b0-a31d-8dbb98229f15	\N	\N	\N	\N	\N	\N	2026-12-24 13:20:54.600588
04bfc698-f66f-487f-9701-da831b81b138	2026-12-24	Assigned	77777777-7777-7777-7777-777777777777	26dc178d-6963-4995-9780-06e4e0904290	needed	Auto-forwarded to Asset Admin (Request by Manager).	f	Assigned by Asset Admin	\N	\N	15000.00	\N	9051e828-8bb0-4276-8a9e-a19ae42e5e6e	\N	\N	\N	\N	\N	\N	2026-12-24 13:21:07.395919
\.


--
-- Data for Name: asset_returns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asset_returns (return_id, return_date, condition, assignment_id, status, manager_comment, employee_id, asset_id, reason, manager_action, is_read, fine_applied_by, fine_amount, fine_paid, rm_comment) FROM stdin;
\.


--
-- Data for Name: asset_transfers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asset_transfers (transfer_id, transfer_date, reason, assignment_id) FROM stdin;
\.


--
-- Data for Name: assets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assets (asset_id, asset_tag, serial_number, status, purchase_date, category_id, vendor_id, location_id, dept_id) FROM stdin;
718f905c-2fcf-4152-97b2-15e63aa22415	GEN-PRO-001	SN-LAP-7X2A1B	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	5b306a1a-e685-48ac-ad04-bb37c6e7439b	558a80e7-439b-4af1-941b-40623e8a4b0f	9558de8d-9fe3-4ae0-94dc-4f67230d9313
0227fc0a-39b0-4b47-b824-7a22e058d5e0	GEN-PRO-002	SN-LAP-9Y3C2D	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	558a80e7-439b-4af1-941b-40623e8a4b0f	9558de8d-9fe3-4ae0-94dc-4f67230d9313
ebbbe4eb-17d6-4dd7-98c4-60236c165da6	GEN-PRO-003	SN-LAP-4Z8E3F	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	9051e828-8bb0-4276-8a9e-a19ae42e5e6e	4ee4ea5b-2c5e-4341-9800-d9dc63dc8099	9558de8d-9fe3-4ae0-94dc-4f67230d9313
9342f8aa-417b-421d-9e67-b5ebe3569960	GEN-PRO-004	SN-MON-2B7G4H	Available	2026-12-24	4f8d627d-bfda-4751-a4f4-8ea0d31939ad	5b306a1a-e685-48ac-ad04-bb37c6e7439b	558a80e7-439b-4af1-941b-40623e8a4b0f	9558de8d-9fe3-4ae0-94dc-4f67230d9313
6525893c-5717-4d64-8289-a4fe4aab22f3	GEN-PRO-005	SN-MON-6C9H5J	Available	2026-12-24	4f8d627d-bfda-4751-a4f4-8ea0d31939ad	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	29f3fdcc-234e-4bc5-96b3-b606e9a31016	9558de8d-9fe3-4ae0-94dc-4f67230d9313
171021bb-8f86-4b12-b3d9-c20f2c2498c8	GEN-PRO-007	SN-MOU-8E5L7M	Available	2026-12-24	c4280e6f-338a-461f-8f19-59750a33d7d9	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	558a80e7-439b-4af1-941b-40623e8a4b0f	9558de8d-9fe3-4ae0-94dc-4f67230d9313
aacf7927-5af8-46aa-b4fb-b1c30f5cc9c6	GEN-PRO-008	SN-WEB-3F6M8N	Available	2026-12-24	2d7f7bf5-3c34-4c80-9872-d081157a5245	1002d7c3-fafc-41b0-a31d-8dbb98229f15	558a80e7-439b-4af1-941b-40623e8a4b0f	9558de8d-9fe3-4ae0-94dc-4f67230d9313
42060b42-0274-4085-b537-4542bd4d3c9e	GEN-PRO-009	SN-LAP-5G7N9P	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	558a80e7-439b-4af1-941b-40623e8a4b0f	821d3afb-4f9a-4a02-9653-c06931f1a17a
e1d8c370-fa39-473b-a3aa-20f009454243	GEN-PRO-010	SN-LAP-2H8P1Q	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	5b306a1a-e685-48ac-ad04-bb37c6e7439b	29f3fdcc-234e-4bc5-96b3-b606e9a31016	821d3afb-4f9a-4a02-9653-c06931f1a17a
c7a19948-4355-493b-a6d6-4a6899170f74	GEN-PRO-011	SN-CHR-9J1Q2R	Available	2026-12-24	27dc0557-7b60-48d1-99db-4fa56d3d527e	32522431-8976-4268-827c-cc9620bb79c0	558a80e7-439b-4af1-941b-40623e8a4b0f	821d3afb-4f9a-4a02-9653-c06931f1a17a
a9dc8aad-173c-47f9-bb10-31de228c25b6	GEN-PRO-012	SN-CHR-4K2R3S	Available	2026-12-24	27dc0557-7b60-48d1-99db-4fa56d3d527e	32522431-8976-4268-827c-cc9620bb79c0	4ee4ea5b-2c5e-4341-9800-d9dc63dc8099	821d3afb-4f9a-4a02-9653-c06931f1a17a
04b1c5d3-e6a4-40d6-ad8e-97eadc1f1ea2	GEN-PRO-013	SN-DSK-7L3S4T	Available	2026-12-24	1bacb0ea-6003-466b-a220-229d9ec779f5	32522431-8976-4268-827c-cc9620bb79c0	558a80e7-439b-4af1-941b-40623e8a4b0f	821d3afb-4f9a-4a02-9653-c06931f1a17a
2f0078f6-9e7f-4683-9578-a26dc71bee1b	GEN-PRO-014	SN-PRN-1M4T5U	Available	2026-12-24	90e2e186-dca9-43cc-babf-f08d5995b583	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	558a80e7-439b-4af1-941b-40623e8a4b0f	821d3afb-4f9a-4a02-9653-c06931f1a17a
915ca727-f25e-43df-9db1-38b7977fb9ab	GEN-PRO-015	SN-LAP-8N5U6V	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	5b306a1a-e685-48ac-ad04-bb37c6e7439b	558a80e7-439b-4af1-941b-40623e8a4b0f	8fdf2208-eae9-4e3f-a22c-f5b31a674d30
ef9f15ef-d064-454d-afdc-cab3d58f91c0	GEN-PRO-016	SN-LAP-3P6V7W	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	29f3fdcc-234e-4bc5-96b3-b606e9a31016	8fdf2208-eae9-4e3f-a22c-f5b31a674d30
b64add8c-ab44-4a42-8c64-f61208a8206d	GEN-PRO-017	SN-MON-6Q7W8X	Available	2026-12-24	4f8d627d-bfda-4751-a4f4-8ea0d31939ad	5b306a1a-e685-48ac-ad04-bb37c6e7439b	558a80e7-439b-4af1-941b-40623e8a4b0f	8fdf2208-eae9-4e3f-a22c-f5b31a674d30
c0c3b08f-fe19-4e8f-8e7c-f29fbffc2512	GEN-PRO-018	SN-PRN-2R8X9Y	Available	2026-12-24	90e2e186-dca9-43cc-babf-f08d5995b583	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	558a80e7-439b-4af1-941b-40623e8a4b0f	8fdf2208-eae9-4e3f-a22c-f5b31a674d30
e19a4a25-1780-4b41-b1d1-47d05f736155	GEN-PRO-019	SN-CAB-5S9Y1Z	Available	2026-12-24	199f1299-8d2c-4fba-8478-624bb4722c72	32522431-8976-4268-827c-cc9620bb79c0	558a80e7-439b-4af1-941b-40623e8a4b0f	8fdf2208-eae9-4e3f-a22c-f5b31a674d30
e2cbb9fb-a78a-4069-818d-f80018dd9dac	GEN-PRO-020	SN-LAP-1T1Z2A	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	9051e828-8bb0-4276-8a9e-a19ae42e5e6e	29f3fdcc-234e-4bc5-96b3-b606e9a31016	6ce87f70-9b52-4396-970b-d9b8df0dff4a
fcc93601-377b-41f8-baa4-c40320e6bd70	GEN-PRO-021	SN-LAP-9U2A3B	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	5b306a1a-e685-48ac-ad04-bb37c6e7439b	29f3fdcc-234e-4bc5-96b3-b606e9a31016	6ce87f70-9b52-4396-970b-d9b8df0dff4a
14abfa8f-9f5f-43a4-b227-279a14ecd274	GEN-PRO-022	SN-MON-4V3B4C	Available	2026-12-24	4f8d627d-bfda-4751-a4f4-8ea0d31939ad	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	29f3fdcc-234e-4bc5-96b3-b606e9a31016	6ce87f70-9b52-4396-970b-d9b8df0dff4a
a2bebe87-591f-40d5-9cf0-9796cf390321	GEN-PRO-023	SN-DSK-8W4C5D	Available	2026-12-24	1bacb0ea-6003-466b-a220-229d9ec779f5	32522431-8976-4268-827c-cc9620bb79c0	29f3fdcc-234e-4bc5-96b3-b606e9a31016	6ce87f70-9b52-4396-970b-d9b8df0dff4a
b4d589fc-f7ea-4ca3-9d4a-7802163566d2	GEN-PRO-024	SN-CHR-2X5D6E	Available	2026-12-24	27dc0557-7b60-48d1-99db-4fa56d3d527e	32522431-8976-4268-827c-cc9620bb79c0	29f3fdcc-234e-4bc5-96b3-b606e9a31016	6ce87f70-9b52-4396-970b-d9b8df0dff4a
51cd0bec-e8d8-4215-965e-fc3cea567f83	GEN-PRO-025	SN-HPH-6Y6E7F	Available	2026-12-24	337676af-d5c1-45b0-bbdd-9c13583f0e68	1002d7c3-fafc-41b0-a31d-8dbb98229f15	29f3fdcc-234e-4bc5-96b3-b606e9a31016	6ce87f70-9b52-4396-970b-d9b8df0dff4a
33fe6163-b4bc-4149-9eea-9957499a7942	GEN-PRO-026	SN-LAP-3Z7F8G	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	5b306a1a-e685-48ac-ad04-bb37c6e7439b	4ee4ea5b-2c5e-4341-9800-d9dc63dc8099	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
480bf03e-3d62-4a45-98a0-24738c8a4aea	GEN-PRO-027	SN-LAP-7A8G9H	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	8c2d878e-1ad9-4da2-9562-b61319c2306c	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
4acfb61e-dc35-4e29-a1ec-893174a82b2a	GEN-PRO-028	SN-DSK-1B9H1J	Available	2026-12-24	1bacb0ea-6003-466b-a220-229d9ec779f5	32522431-8976-4268-827c-cc9620bb79c0	4ee4ea5b-2c5e-4341-9800-d9dc63dc8099	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
1bae21a3-98d2-4aec-8b5a-3b3b1a585882	GEN-PRO-029	SN-LCK-5C1J2K	Available	2026-12-24	1864cab3-3b7b-48f3-8a1e-e31d77451856	32522431-8976-4268-827c-cc9620bb79c0	8c2d878e-1ad9-4da2-9562-b61319c2306c	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
a3fc3777-250b-45db-82f5-6adbcd3d9f5a	GEN-PRO-030	SN-CHR-9D2K3L	Available	2026-12-24	27dc0557-7b60-48d1-99db-4fa56d3d527e	32522431-8976-4268-827c-cc9620bb79c0	4ee4ea5b-2c5e-4341-9800-d9dc63dc8099	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a
38bdbfe2-80cc-4ac3-9c22-afb93e65eb7b	GEN-PRO-031	SN-LAP-4E3L4M	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	5b306a1a-e685-48ac-ad04-bb37c6e7439b	558a80e7-439b-4af1-941b-40623e8a4b0f	242605b2-f6cc-40b2-adee-a3ab43a1dfd2
0a992d78-bad8-494d-a89b-a41e39af79b2	GEN-PRO-032	SN-LAP-8F4M5N	Available	2026-12-24	80b53cda-38f0-4a6b-bda7-2dcd19bec1a5	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	29f3fdcc-234e-4bc5-96b3-b606e9a31016	242605b2-f6cc-40b2-adee-a3ab43a1dfd2
bb09fe4a-02d2-404f-8304-d0fc82105ed7	GEN-PRO-033	SN-MON-2G5N6P	Available	2026-12-24	4f8d627d-bfda-4751-a4f4-8ea0d31939ad	5b306a1a-e685-48ac-ad04-bb37c6e7439b	558a80e7-439b-4af1-941b-40623e8a4b0f	242605b2-f6cc-40b2-adee-a3ab43a1dfd2
2597d467-8677-479d-b05e-aa1adfbaaaa0	GEN-PRO-034	SN-DSK-6H6P7Q	Available	2026-12-24	1bacb0ea-6003-466b-a220-229d9ec779f5	32522431-8976-4268-827c-cc9620bb79c0	558a80e7-439b-4af1-941b-40623e8a4b0f	242605b2-f6cc-40b2-adee-a3ab43a1dfd2
ec8c0a13-7a8e-47c8-b3f4-379a6e46473f	GEN-PRO-035	SN-TBL-1J7Q8R	Available	2026-12-24	75cd4464-fc5d-448e-9f56-00d09d9e2d33	32522431-8976-4268-827c-cc9620bb79c0	29f3fdcc-234e-4bc5-96b3-b606e9a31016	242605b2-f6cc-40b2-adee-a3ab43a1dfd2
008634dc-8c17-4066-83b2-babb96d2dacc	GEN-PRO-036	SN-PRN-5K8R9S	Available	2026-12-24	90e2e186-dca9-43cc-babf-f08d5995b583	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	558a80e7-439b-4af1-941b-40623e8a4b0f	242605b2-f6cc-40b2-adee-a3ab43a1dfd2
231b84b6-8c1b-4d3c-8550-0179b2036022	GEN-PRO-006	SN-KEY-1D3K6L	Available	2026-12-24	1e33d9a7-9723-4ea0-b0f1-a546b6946076	5b306a1a-e685-48ac-ad04-bb37c6e7439b	558a80e7-439b-4af1-941b-40623e8a4b0f	9558de8d-9fe3-4ae0-94dc-4f67230d9313
24372ce9-c86c-4156-865d-c7388508c5f0	9558-LOC-9871	SN-LOC-47O40Q	Assigned	2026-12-24	1864cab3-3b7b-48f3-8a1e-e31d77451856	1002d7c3-fafc-41b0-a31d-8dbb98229f15	8c2d878e-1ad9-4da2-9562-b61319c2306c	9558de8d-9fe3-4ae0-94dc-4f67230d9313
753cbd23-6a44-4616-a016-29aaf6c7b341	9558-PRO-4939	SN-PRO-7PE84A	Assigned	2026-12-24	26dc178d-6963-4995-9780-06e4e0904290	9051e828-8bb0-4276-8a9e-a19ae42e5e6e	8c2d878e-1ad9-4da2-9562-b61319c2306c	9558de8d-9fe3-4ae0-94dc-4f67230d9313
4517bef7-6c72-47e2-800b-f8a133f4c8b7	9558-HEA-0969	SN-HEA-3P4L8Q	In Use	2026-12-24	337676af-d5c1-45b0-bbdd-9c13583f0e68	12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	8c2d878e-1ad9-4da2-9562-b61319c2306c	9558de8d-9fe3-4ae0-94dc-4f67230d9313
\.


--
-- Data for Name: audits; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audits (audit_id, audit_date, findings, asset_id) FROM stdin;
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departments (department_id, department_name, location_id) FROM stdin;
821d3afb-4f9a-4a02-9653-c06931f1a17a	HR Department	\N
9558de8d-9fe3-4ae0-94dc-4f67230d9313	IT Department	\N
8fdf2208-eae9-4e3f-a22c-f5b31a674d30	Finance Department	\N
6ce87f70-9b52-4396-970b-d9b8df0dff4a	Sales & Marketing	\N
7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a	Operations	\N
242605b2-f6cc-40b2-adee-a3ab43a1dfd2	Procurement	\N
\.


--
-- Data for Name: depreciation; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.depreciation (depreciation_id, rate, value, asset_id) FROM stdin;
\.


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employees (employee_id, name, contact, department_id, user_id, manager_id, cnic, joining_date, designation, address, emergency_contact, asset_admin_id) FROM stdin;
11111111-1111-1111-1111-111111111111	Ayesha Khan	03001112221	821d3afb-4f9a-4a02-9653-c06931f1a17a	11111111-0000-0000-0000-000000000001	\N	42101-1111111-1	2022-01-10	HR Manager	\N	\N	3bd57d34-28c8-425c-bf83-aa2eb1e160f6
44444444-4444-4444-4444-444444444444	Bilal Ahmed	03002223331	8fdf2208-eae9-4e3f-a22c-f5b31a674d30	44444444-0000-0000-0000-000000000001	\N	42101-2222222-1	2021-11-05	Finance Manager	\N	\N	29a2525d-c9fa-453b-985f-1cfbe41852f5
99999999-9999-9999-9999-999999999999	Sara Ali	03004445551	6ce87f70-9b52-4396-970b-d9b8df0dff4a	99999999-0000-0000-0000-000000000001	\N	42101-4444444-1	2022-07-01	Sales Manager	\N	\N	76952dc0-1f42-4f45-95fa-34e284c06d0b
30303030-3030-3030-3030-303030303030	Imran Khan	03005556661	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a	30303030-0000-0000-0000-000000000001	\N	42101-5555555-1	2021-09-15	Operations Manager	\N	\N	f64ed2da-f946-45a7-ac15-e248cf799aa9
60606060-6060-6060-6060-606060606060	Tariq Mehmood	03006667771	242605b2-f6cc-40b2-adee-a3ab43a1dfd2	60606060-0000-0000-0000-000000000001	\N	42101-6666666-1	2022-02-20	Procurement Manager	\N	\N	de31ab48-0b1f-475e-b156-5fafe11c563b
77777777-7777-7777-7777-777777777777	Faisal Khan	03003334441	9558de8d-9fe3-4ae0-94dc-4f67230d9313	77777777-0000-0000-0000-000000000001	\N	42101-3333333-1	2023-04-10	Network Admin			6fcdc7b7-0064-4bfd-afaa-6ee4b4305e0d
22222222-2222-2222-2222-222222222222	Zainab Fatima	03001112222	821d3afb-4f9a-4a02-9653-c06931f1a17a	22222222-0000-0000-0000-000000000001	11111111-1111-1111-1111-111111111111	42101-1111111-2	2023-03-15	HR Executive	\N	\N	3bd57d34-28c8-425c-bf83-aa2eb1e160f6
33333333-3333-3333-3333-333333333333	Omar Farooq	03001112223	821d3afb-4f9a-4a02-9653-c06931f1a17a	33333333-0000-0000-0000-000000000001	11111111-1111-1111-1111-111111111111	42101-1111111-3	2023-08-20	Recruiter	\N	\N	3bd57d34-28c8-425c-bf83-aa2eb1e160f6
55555555-5555-5555-5555-555555555555	Sana Malik	03002223332	8fdf2208-eae9-4e3f-a22c-f5b31a674d30	55555555-0000-0000-0000-000000000001	44444444-4444-4444-4444-444444444444	42101-2222222-2	2023-02-14	Accountant	\N	\N	29a2525d-c9fa-453b-985f-1cfbe41852f5
66666666-6666-6666-6666-666666666666	Hamza Ali	03002223333	8fdf2208-eae9-4e3f-a22c-f5b31a674d30	66666666-0000-0000-0000-000000000001	44444444-4444-4444-4444-444444444444	42101-2222222-3	2023-09-01	Financial Analyst	\N	\N	29a2525d-c9fa-453b-985f-1cfbe41852f5
40404040-4040-4040-4040-404040404040	Adeel 	03005556661	821d3afb-4f9a-4a02-9653-c06931f1a17a	40404040-0000-0000-0000-000000000001	11111111-1111-1111-1111-111111111111	42101-5551555-0	2022-12-01	Operations Executive			3bd57d34-28c8-425c-bf83-aa2eb1e160f6
de31ab48-0b1f-475e-b156-5fafe11c563b	Procurement Head	03005444441	242605b2-f6cc-40b2-adee-a3ab43a1dfd2	1a7c36fc-3b2c-4e18-be94-9ce09fad7de9	\N	42101-5551555-9	2026-12-24	Procurement Director		03115002225	\N
456c1188-6101-4b5f-b8f8-b3491f9d96f8	Procurement Officer	03002222222	242605b2-f6cc-40b2-adee-a3ab43a1dfd2	ff65c805-0879-4e06-92e9-dff3bce02a40	\N	42101-2222222-9	2026-12-24	Procurement Officer	\N	\N	\N
58610ca6-f4c1-4b20-a025-a3ed68e680fd	Finance Manager	03003333333	8fdf2208-eae9-4e3f-a22c-f5b31a674d30	c095e1cc-cb3a-4228-a183-a895b7bfc5f8	\N	42101-3333333-9	2026-12-24	Finance Manager	\N	\N	\N
10101010-1010-1010-1010-101010101010	Usman Tariq	03004445552	6ce87f70-9b52-4396-970b-d9b8df0dff4a	10101010-0000-0000-0000-000000000001	99999999-9999-9999-9999-999999999999	42101-4444444-2	2023-05-12	Sales Executive	\N	\N	76952dc0-1f42-4f45-95fa-34e284c06d0b
20202020-2020-2020-2020-202020202020	Maryam Javed	03004445553	6ce87f70-9b52-4396-970b-d9b8df0dff4a	20202020-0000-0000-0000-000000000001	99999999-9999-9999-9999-999999999999	42101-4444444-3	2023-10-01	Marketing Officer	\N	\N	76952dc0-1f42-4f45-95fa-34e284c06d0b
50505050-5050-5050-5050-505050505050	Nida Yasir	03005556663	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a	50505050-0000-0000-0000-000000000001	30303030-3030-3030-3030-303030303030	42101-5555555-3	2023-11-20	Logistics Officer	\N	\N	f64ed2da-f946-45a7-ac15-e248cf799aa9
70707070-7070-7070-7070-707070707070	Kashif Ali	03006667772	242605b2-f6cc-40b2-adee-a3ab43a1dfd2	70707070-0000-0000-0000-000000000001	60606060-6060-6060-6060-606060606060	42101-6666666-2	2023-01-10	Purchasing Officer	\N	\N	de31ab48-0b1f-475e-b156-5fafe11c563b
80808080-8080-8080-8080-808080808080	Sadia Imam	03006667773	242605b2-f6cc-40b2-adee-a3ab43a1dfd2	80808080-0000-0000-0000-000000000001	60606060-6060-6060-6060-606060606060	42101-6666666-3	2023-06-25	Vendor Coordinator	\N	\N	de31ab48-0b1f-475e-b156-5fafe11c563b
4c9201fa-d729-4fce-953a-aecede829e3f	 Hira Noor	 03003334442 	9558de8d-9fe3-4ae0-94dc-4f67230d9313	c9188188-e359-4cd4-a57c-bbdc8981073a	77777777-7777-7777-7777-777777777777	42101-3333333-2	2026-12-21	System Analyst	\N	\N	6fcdc7b7-0064-4bfd-afaa-6ee4b4305e0d
c37b566a-6d84-4a83-9936-0bb669551422	mysa	03001234567	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a	8f1e3ae4-b4f3-4b3e-b0a5-b97ce84cf84b	30303030-3030-3030-3030-303030303030	42101-14444567-8	2026-11-09	HR Executive	Street 1	v	f64ed2da-f946-45a7-ac15-e248cf799aa9
3bd57d34-28c8-425c-bf83-aa2eb1e160f6	HR Head	\N	821d3afb-4f9a-4a02-9653-c06931f1a17a	9caf7742-ab94-4c1d-845c-8911f8d6f2f5	\N	\N	\N	HR Director	\N	\N	\N
29a2525d-c9fa-453b-985f-1cfbe41852f5	Finance Head	\N	8fdf2208-eae9-4e3f-a22c-f5b31a674d30	5646641b-3b02-4128-a17e-32f92d0adaa3	\N	\N	\N	Finance Director	\N	\N	\N
6fcdc7b7-0064-4bfd-afaa-6ee4b4305e0d	IT Head	\N	9558de8d-9fe3-4ae0-94dc-4f67230d9313	af74249f-ebb2-4450-86ff-2dd13dfc6547	\N	\N	\N	IT Director	\N	\N	\N
f64ed2da-f946-45a7-ac15-e248cf799aa9	Operations Head	03145566777	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a	8d3a6449-8387-4981-b594-4b66b525401f	\N	42101-5551555-1	2026-12-24	Operations Director		03110002223	\N
f2b01a9d-0e59-473f-8842-2f4cca51e36d	Senior Manager	03004444444	7bd190aa-4285-48b7-9fd2-2ac8d62a9f4a	9908fd05-a061-431e-b89e-53ef06e6fc32	\N	42101-4444444-9	2026-12-23	Senior Manager		03110002223	f64ed2da-f946-45a7-ac15-e248cf799aa9
76952dc0-1f42-4f45-95fa-34e284c06d0b	Sales Head	03004444441	6ce87f70-9b52-4396-970b-d9b8df0dff4a	2f65b255-4451-4ebc-b48e-0c2d03b5d2b4	\N	37401-2222233-8	2026-12-24	Sales Director		03110002225	\N
\.


--
-- Data for Name: financial_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.financial_records (financial_id, amount, transaction_type, asset_id) FROM stdin;
\.


--
-- Data for Name: fines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fines (fine_id, employee_id, issued_by, amount, reason, is_read, created_at) FROM stdin;
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.locations (location_id, building, floor, room) FROM stdin;
4ee4ea5b-2c5e-4341-9800-d9dc63dc8099	Main HQ	2nd Floor	Room 201
558a80e7-439b-4af1-941b-40623e8a4b0f	Head Office	1st Floor	Room 101
d05734ab-0623-4dc3-9764-70ef592292a2	Head Office	2nd Floor	Room 205
29f3fdcc-234e-4bc5-96b3-b606e9a31016	Branch Office	Ground Floor	Reception
8c2d878e-1ad9-4da2-9562-b61319c2306c	Warehouse	Ground Floor	Storage Area A
\.


--
-- Data for Name: maintenance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.maintenance (maintenance_id, maintenance_date, cost, asset_id) FROM stdin;
\.


--
-- Data for Name: permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.permissions (permission_id, permission_name) FROM stdin;
e5d4abd2-489f-4cff-89eb-24ba4fe4b47e	CREATE_ASSET
04f707c4-d209-415a-84b9-e5cf8b398a2e	READ_ASSET
f0bef885-c587-4fa9-9514-dc9f41f5a55b	UPDATE_ASSET
1d173860-c86b-4790-8f7b-ea07b17014f7	DELETE_ASSET
4a22171a-76d9-484c-9296-05758fc642a8	APPROVE_REQUEST
c8fa29c5-e05a-439b-8b25-629d7ac90870	ASSIGN_ASSET
\.


--
-- Data for Name: request_approvals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_approvals (approval_id, approval_status, approved_on, request_id, approved_by) FROM stdin;
\.


--
-- Data for Name: role_permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.role_permissions (role_id, permission_id) FROM stdin;
2a22e2b7-5293-493d-9f44-901f64c35ae4	e5d4abd2-489f-4cff-89eb-24ba4fe4b47e
2a22e2b7-5293-493d-9f44-901f64c35ae4	04f707c4-d209-415a-84b9-e5cf8b398a2e
2a22e2b7-5293-493d-9f44-901f64c35ae4	f0bef885-c587-4fa9-9514-dc9f41f5a55b
2a22e2b7-5293-493d-9f44-901f64c35ae4	1d173860-c86b-4790-8f7b-ea07b17014f7
2a22e2b7-5293-493d-9f44-901f64c35ae4	4a22171a-76d9-484c-9296-05758fc642a8
2a22e2b7-5293-493d-9f44-901f64c35ae4	c8fa29c5-e05a-439b-8b25-629d7ac90870
fbd0f03e-e55d-47d6-a08e-d9979db04da9	04f707c4-d209-415a-84b9-e5cf8b398a2e
fbd0f03e-e55d-47d6-a08e-d9979db04da9	4a22171a-76d9-484c-9296-05758fc642a8
fbd0f03e-e55d-47d6-a08e-d9979db04da9	c8fa29c5-e05a-439b-8b25-629d7ac90870
be2bb751-0b5e-4572-8df4-9438b880d473	04f707c4-d209-415a-84b9-e5cf8b398a2e
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (role_id, role_name) FROM stdin;
fbd0f03e-e55d-47d6-a08e-d9979db04da9	Manager
be2bb751-0b5e-4572-8df4-9438b880d473	Employee
2a22e2b7-5293-493d-9f44-901f64c35ae4	Super Admin
5c131f3f-ce08-4c8c-8fd5-58f503d2777c	Asset Admin
84bc93d4-4c11-4d05-b24e-53342b41351d	Procurement
5646b4fc-0322-439e-b85e-6e33e0ea8ef8	Finance Manager
c8b51129-bfe4-4a3a-bfb1-06e3cb1ff707	Senior Management
\.


--
-- Data for Name: status_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.status_history (history_id, old_status, new_status, changed_at, asset_id) FROM stdin;
\.


--
-- Data for Name: subscriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.subscriptions (subscription_id, license_key, expiry_date, asset_id) FROM stdin;
\.


--
-- Data for Name: system_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_settings (id, primary_color, accent_color, bg_color, logo_url, updated_at, senior_approval_threshold) FROM stdin;
1	#1E3A2A	#D9A05B	#F4F5F7	data:image/jpeg;base64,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	2026-11-27 14:48:56.547633	50000.00
2	#1F3049	#C9A15B	#F4F5F7	\N	2026-12-24 07:56:20.177979	50000.00
3	#1F3049	#C9A15B	#F4F5F7	\N	2026-12-24 07:57:53.953211	50000.00
\.


--
-- Data for Name: user_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_roles (user_id, role_id) FROM stdin;
a403d84c-1b62-44af-bd67-af1686fe105c	fbd0f03e-e55d-47d6-a08e-d9979db04da9
652a9760-2371-4044-bdd0-60f5afff0fcd	fbd0f03e-e55d-47d6-a08e-d9979db04da9
1862aae3-1923-46e2-90ac-20e87099c7d4	fbd0f03e-e55d-47d6-a08e-d9979db04da9
96ced9d1-dd3d-41c3-a67d-266ed3296ab0	be2bb751-0b5e-4572-8df4-9438b880d473
86e02bda-ba99-4d9d-b520-ebe295b84534	fbd0f03e-e55d-47d6-a08e-d9979db04da9
dbe2d143-21e5-4e3a-9541-b9d787f4d296	be2bb751-0b5e-4572-8df4-9438b880d473
11111111-0000-0000-0000-000000000001	fbd0f03e-e55d-47d6-a08e-d9979db04da9
22222222-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
33333333-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
44444444-0000-0000-0000-000000000001	fbd0f03e-e55d-47d6-a08e-d9979db04da9
55555555-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
66666666-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
99999999-0000-0000-0000-000000000001	fbd0f03e-e55d-47d6-a08e-d9979db04da9
10101010-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
20202020-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
30303030-0000-0000-0000-000000000001	fbd0f03e-e55d-47d6-a08e-d9979db04da9
50505050-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
60606060-0000-0000-0000-000000000001	fbd0f03e-e55d-47d6-a08e-d9979db04da9
70707070-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
80808080-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
77777777-0000-0000-0000-000000000001	fbd0f03e-e55d-47d6-a08e-d9979db04da9
c9188188-e359-4cd4-a57c-bbdc8981073a	be2bb751-0b5e-4572-8df4-9438b880d473
9caf7742-ab94-4c1d-845c-8911f8d6f2f5	5c131f3f-ce08-4c8c-8fd5-58f503d2777c
5646641b-3b02-4128-a17e-32f92d0adaa3	5c131f3f-ce08-4c8c-8fd5-58f503d2777c
af74249f-ebb2-4450-86ff-2dd13dfc6547	5c131f3f-ce08-4c8c-8fd5-58f503d2777c
40c6c9df-1371-4042-b939-82cb6188317b	2a22e2b7-5293-493d-9f44-901f64c35ae4
ff65c805-0879-4e06-92e9-dff3bce02a40	84bc93d4-4c11-4d05-b24e-53342b41351d
c095e1cc-cb3a-4228-a183-a895b7bfc5f8	5646b4fc-0322-439e-b85e-6e33e0ea8ef8
40404040-0000-0000-0000-000000000001	be2bb751-0b5e-4572-8df4-9438b880d473
8f1e3ae4-b4f3-4b3e-b0a5-b97ce84cf84b	be2bb751-0b5e-4572-8df4-9438b880d473
8d3a6449-8387-4981-b594-4b66b525401f	5c131f3f-ce08-4c8c-8fd5-58f503d2777c
9908fd05-a061-431e-b89e-53ef06e6fc32	c8b51129-bfe4-4a3a-bfb1-06e3cb1ff707
2f65b255-4451-4ebc-b48e-0c2d03b5d2b4	5c131f3f-ce08-4c8c-8fd5-58f503d2777c
1a7c36fc-3b2c-4e18-be94-9ce09fad7de9	5c131f3f-ce08-4c8c-8fd5-58f503d2777c
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, email, password_hash, status, created_at) FROM stdin;
dbe2d143-21e5-4e3a-9541-b9d787f4d296	test.employee@techavenue.com	$2a$10$y2U2oRheZ/j9qkCKq7P/l.u15.1owiELHMDYyzIfqq23O7acGKLuq	Suspended	2026-11-23 17:25:59.569139
11111111-0000-0000-0000-000000000001	ayesha.hr@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:06:12.473684
22222222-0000-0000-0000-000000000001	zainab.hr@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:06:12.473684
44444444-0000-0000-0000-000000000001	bilal.finance@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:07:23.54523
55555555-0000-0000-0000-000000000001	sana.finance@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:07:23.54523
66666666-0000-0000-0000-000000000001	hamza.finance@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:07:23.54523
77777777-0000-0000-0000-000000000001	faisal.it@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:07:37.808478
10101010-0000-0000-0000-000000000001	usman.sales@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:07:51.143824
20202020-0000-0000-0000-000000000001	maryam.sales@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:07:51.143824
30303030-0000-0000-0000-000000000001	imran.ops@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:08:02.644231
50505050-0000-0000-0000-000000000001	nida.ops@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:08:02.644231
70707070-0000-0000-0000-000000000001	kashif.proc@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:08:13.06194
80808080-0000-0000-0000-000000000001	sadia.proc@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:08:13.06194
40404040-0000-0000-0000-000000000001	adeel.ops@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:08:02.644231
8f1e3ae4-b4f3-4b3e-b0a5-b97ce84cf84b	mysa@techavenue.com	$2a$10$GorhwzFmhmGh3naHRejKYOJp/86hRk9Huc7toTBz1E0CW.l3HMV8C	Active	2026-11-25 03:27:23.454657
c9188188-e359-4cd4-a57c-bbdc8981073a	hira.it@techavenue.com	$2a$10$uRA4OPmvGDrbfYnnfmb//enGvsj0H2rctVu4MaoXFc5d.97fNkSs2	Active	2026-11-26 00:53:42.48801
33333333-0000-0000-0000-000000000001	omar.hr@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Suspended	2026-11-25 02:06:12.473684
9caf7742-ab94-4c1d-845c-8911f8d6f2f5	hr.head@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-30 22:50:52.417828
af74249f-ebb2-4450-86ff-2dd13dfc6547	it.head@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-30 22:50:52.417828
5646641b-3b02-4128-a17e-32f92d0adaa3	finance.head@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-30 22:50:52.417828
2f65b255-4451-4ebc-b48e-0c2d03b5d2b4	sales.head@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-30 22:50:52.417828
8d3a6449-8387-4981-b594-4b66b525401f	ops.head@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-30 22:50:52.417828
1a7c36fc-3b2c-4e18-be94-9ce09fad7de9	procurement.head@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-30 22:50:52.417828
99999999-0000-0000-0000-000000000001	sara.sales@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:07:51.143824
60606060-0000-0000-0000-000000000001	tariq.proc@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-25 02:08:13.06194
40c6c9df-1371-4042-b939-82cb6188317b	maira@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-11-16 11:44:01.052581
d470cfb6-9d07-4b33-8f34-9cef556dc6ef	aly@test.com	$2a$10$Xw4x4sbl14y6L19/IPtffe8jTY6oKNcc1r9Iug0IM9d98c8nNocYG	Active	2026-11-16 11:47:37.048242
a403d84c-1b62-44af-bd67-af1686fe105c	ali@techavenue.com	$2a$10$XeGPXmWst3tUbgJ78YnRoeDtEtxvxKYMuy0sdv.yASEq1olMccwn6	Active	2026-11-22 22:44:25.056505
652a9760-2371-4044-bdd0-60f5afff0fcd	alikhan@techavenue.com	$2a$10$nJCreo1V.Obgrx9kCzl/6u8kFwGcH98w3Pfz0FTzu2MESQQb9cqeW	Active	2026-11-22 22:48:15.109637
1862aae3-1923-46e2-90ac-20e87099c7d4	ali.khan.manager@techavenue.com	$2a$10$bDHvEdHXfytRH7UdzdPzmO.o9N8WSa9/41aWPW2Jmg/TDvJEzIqxi	Active	2026-11-22 22:50:24.513746
96ced9d1-dd3d-41c3-a67d-266ed3296ab0	usman.hr@techavenue.com	$2a$10$bsPRQERDR2pO0RPddYzEpuD80UaOST4pPtEHyRHTTzJg66yTf.f/i	Active	2026-11-22 23:18:36.952011
86e02bda-ba99-4d9d-b520-ebe295b84534	kamran.manager@techavenue.com	$2a$10$Ez6dvkT1ssu/x4AXr/SIN.Nu3tm9i2dd5EsD5LlxrEOpdDOYuumEi	Active	2026-11-22 23:21:46.892239
ff65c805-0879-4e06-92e9-dff3bce02a40	procurement@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-12-24 04:33:07.702829
c095e1cc-cb3a-4228-a183-a895b7bfc5f8	finance@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-12-24 04:33:07.702829
9908fd05-a061-431e-b89e-53ef06e6fc32	senior@techavenue.com	$2a$10$ZO9k0x4RVnncc7uw9ZA23ONjsL/ItURz09zkU2KmmGYxhSKladpxe	Active	2026-12-24 04:33:07.702829
\.


--
-- Data for Name: vendors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendors (vendor_id, vendor_name, email, phone) FROM stdin;
1002d7c3-fafc-41b0-a31d-8dbb98229f15	Tech Solutions Ltd	contact@techsolutions.com	03001234567
5b306a1a-e685-48ac-ad04-bb37c6e7439b	Dell Technologies	sales@dell.com	111-222-333
12e4d76e-1fbe-40d9-aad5-4c2d0b3a6101	HP Inc	support@hp.com	444-555-666
9051e828-8bb0-4276-8a9e-a19ae42e5e6e	Apple Store	business@apple.com	777-888-999
32522431-8976-4268-827c-cc9620bb79c0	Local Furniture Mart	info@furnituremart.com	000-111-222
\.


--
-- Data for Name: warranties; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.warranties (warranty_id, start_date, end_date, asset_id) FROM stdin;
\.


--
-- Name: system_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.system_settings_id_seq', 3, true);


--
-- Name: asset_assignments asset_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_assignments
    ADD CONSTRAINT asset_assignments_pkey PRIMARY KEY (assignment_id);


--
-- Name: asset_categories asset_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_categories
    ADD CONSTRAINT asset_categories_pkey PRIMARY KEY (category_id);


--
-- Name: asset_documents asset_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_documents
    ADD CONSTRAINT asset_documents_pkey PRIMARY KEY (doc_no, asset_id);


--
-- Name: asset_requests asset_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests
    ADD CONSTRAINT asset_requests_pkey PRIMARY KEY (request_id);


--
-- Name: asset_returns asset_returns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_returns
    ADD CONSTRAINT asset_returns_pkey PRIMARY KEY (return_id);


--
-- Name: asset_transfers asset_transfers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_transfers
    ADD CONSTRAINT asset_transfers_pkey PRIMARY KEY (transfer_id);


--
-- Name: assets assets_asset_tag_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_asset_tag_key UNIQUE (asset_tag);


--
-- Name: assets assets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_pkey PRIMARY KEY (asset_id);


--
-- Name: audits audits_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audits
    ADD CONSTRAINT audits_pkey PRIMARY KEY (audit_id);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (department_id);


--
-- Name: depreciation depreciation_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.depreciation
    ADD CONSTRAINT depreciation_pkey PRIMARY KEY (depreciation_id);


--
-- Name: employees employees_cnic_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_cnic_key UNIQUE (cnic);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (employee_id);


--
-- Name: financial_records financial_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.financial_records
    ADD CONSTRAINT financial_records_pkey PRIMARY KEY (financial_id);


--
-- Name: fines fines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fines
    ADD CONSTRAINT fines_pkey PRIMARY KEY (fine_id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (location_id);


--
-- Name: maintenance maintenance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.maintenance
    ADD CONSTRAINT maintenance_pkey PRIMARY KEY (maintenance_id);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (permission_id);


--
-- Name: request_approvals request_approvals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_approvals
    ADD CONSTRAINT request_approvals_pkey PRIMARY KEY (approval_id);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (role_id, permission_id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (role_id);


--
-- Name: status_history status_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.status_history
    ADD CONSTRAINT status_history_pkey PRIMARY KEY (history_id);


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (subscription_id);


--
-- Name: system_settings system_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_pkey PRIMARY KEY (id);


--
-- Name: asset_categories unique_category_name; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_categories
    ADD CONSTRAINT unique_category_name UNIQUE (category_name);


--
-- Name: departments unique_department_name; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT unique_department_name UNIQUE (department_name);


--
-- Name: vendors unique_vendor_name; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT unique_vendor_name UNIQUE (vendor_name);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (user_id, role_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: vendors vendors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_pkey PRIMARY KEY (vendor_id);


--
-- Name: warranties warranties_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.warranties
    ADD CONSTRAINT warranties_pkey PRIMARY KEY (warranty_id);


--
-- Name: departments_department_name_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX departments_department_name_unique ON public.departments USING btree (department_name);


--
-- Name: idx_asset_categories_dept_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_asset_categories_dept_id ON public.asset_categories USING btree (dept_id);


--
-- Name: roles_role_name_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX roles_role_name_unique ON public.roles USING btree (role_name);


--
-- Name: asset_assignments asset_assignments_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_assignments
    ADD CONSTRAINT asset_assignments_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id);


--
-- Name: asset_assignments asset_assignments_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_assignments
    ADD CONSTRAINT asset_assignments_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.employees(employee_id);


--
-- Name: asset_assignments asset_assignments_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_assignments
    ADD CONSTRAINT asset_assignments_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(employee_id);


--
-- Name: asset_categories asset_categories_dept_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_categories
    ADD CONSTRAINT asset_categories_dept_id_fkey FOREIGN KEY (dept_id) REFERENCES public.departments(department_id) ON DELETE SET NULL;


--
-- Name: asset_categories asset_categories_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_categories
    ADD CONSTRAINT asset_categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.asset_categories(category_id);


--
-- Name: asset_documents asset_documents_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_documents
    ADD CONSTRAINT asset_documents_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- Name: asset_requests asset_requests_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests
    ADD CONSTRAINT asset_requests_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.asset_categories(category_id);


--
-- Name: asset_requests asset_requests_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests
    ADD CONSTRAINT asset_requests_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(employee_id);


--
-- Name: asset_requests asset_requests_vendor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests
    ADD CONSTRAINT asset_requests_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(vendor_id);


--
-- Name: asset_returns asset_returns_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_returns
    ADD CONSTRAINT asset_returns_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id);


--
-- Name: asset_returns asset_returns_assignment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_returns
    ADD CONSTRAINT asset_returns_assignment_id_fkey FOREIGN KEY (assignment_id) REFERENCES public.asset_assignments(assignment_id);


--
-- Name: asset_returns asset_returns_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_returns
    ADD CONSTRAINT asset_returns_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(employee_id);


--
-- Name: asset_transfers asset_transfers_assignment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_transfers
    ADD CONSTRAINT asset_transfers_assignment_id_fkey FOREIGN KEY (assignment_id) REFERENCES public.asset_assignments(assignment_id);


--
-- Name: assets assets_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.asset_categories(category_id);


--
-- Name: assets assets_dept_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_dept_id_fkey FOREIGN KEY (dept_id) REFERENCES public.departments(department_id);


--
-- Name: assets assets_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(location_id);


--
-- Name: assets assets_vendor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(vendor_id);


--
-- Name: audits audits_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audits
    ADD CONSTRAINT audits_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- Name: departments departments_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(location_id);


--
-- Name: depreciation depreciation_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.depreciation
    ADD CONSTRAINT depreciation_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- Name: employees employees_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(department_id);


--
-- Name: employees employees_manager_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES public.employees(employee_id);


--
-- Name: employees employees_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: financial_records financial_records_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.financial_records
    ADD CONSTRAINT financial_records_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- Name: fines fines_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fines
    ADD CONSTRAINT fines_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(employee_id) ON DELETE CASCADE;


--
-- Name: fines fines_issued_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fines
    ADD CONSTRAINT fines_issued_by_fkey FOREIGN KEY (issued_by) REFERENCES public.employees(employee_id) ON DELETE SET NULL;


--
-- Name: maintenance maintenance_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.maintenance
    ADD CONSTRAINT maintenance_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- Name: request_approvals request_approvals_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_approvals
    ADD CONSTRAINT request_approvals_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(user_id);


--
-- Name: request_approvals request_approvals_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_approvals
    ADD CONSTRAINT request_approvals_request_id_fkey FOREIGN KEY (request_id) REFERENCES public.asset_requests(request_id);


--
-- Name: role_permissions role_permissions_permission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.permissions(permission_id) ON DELETE CASCADE;


--
-- Name: role_permissions role_permissions_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(role_id) ON DELETE CASCADE;


--
-- Name: status_history status_history_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.status_history
    ADD CONSTRAINT status_history_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- Name: subscriptions subscriptions_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(role_id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: warranties warranties_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.warranties
    ADD CONSTRAINT warranties_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(asset_id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict duKL4YxMbNK4LBVuUGpW9SYs2G5Tzab53tciyIgviJwkXPGYfOhQL2w4kQXoVRr

