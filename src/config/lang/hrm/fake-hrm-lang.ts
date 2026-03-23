import { HR_BANK_LANG } from "./hr-bank-lang";
import { HR_CONTRACT_LANG } from "./hr-contract-lang";
import { HR_DEGREE_LANG } from "./hr-degree-lang";
import { HR_EMPLOYEE_LANG } from "./hr-employee-lang";
import { HR_EMPLOYEE_ROLE_LANG } from "./hr-employee-role-lang";
import { HR_EMPLOYEE_VER_LANG } from "./hr-employee-ver-lang";
import { HR_HOUR_PER_DATE_LANG } from "./hr-hour-per-day-lang";
import { HR_HOUR_PER_WEEK_LANG } from "./hr-hour-per-week-lang";
import { HR_MARITAL_LANG } from "./hr-marital-lang";
import { HR_NATION_LANG } from "./hr-nation-lang";
import { HR_RELIGION_LANG } from "./hr-relogion-lang";
import { HR_SALARY_LANG } from "./hr-salary-lang";
import { HR_TRAINING_MAJOR_LANG } from "./hr-training-major-lang";


export const LANG_HR_FAKE_DATA = [
    {
        id: 'ERP_HR_MANAGEMENT',
        langDescription: '',
        langVN: 'Quản lý nhân sự',
        langEN: 'Human Resource Management'
    },
    ...HR_EMPLOYEE_LANG,


    ...HR_SALARY_LANG,
    ...HR_BANK_LANG,
    ...HR_CONTRACT_LANG,
    ...HR_DEGREE_LANG,
    ...HR_EMPLOYEE_ROLE_LANG,
    ...HR_HOUR_PER_DATE_LANG,
    ...HR_HOUR_PER_WEEK_LANG,
    ...HR_MARITAL_LANG,
    ...HR_NATION_LANG,
    ...HR_RELIGION_LANG,
    ...HR_TRAINING_MAJOR_LANG,
    ...HR_EMPLOYEE_VER_LANG
]