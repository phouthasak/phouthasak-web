import {
    FORM_ERROR_REQUIRED,
    FORM_ERROR_NAME_PAIR,
    FORM_ERROR_BIRTHDAY,
    FORM_ERROR_ZIP,
    FORM_ERROR_PHONE,
} from './Constants';

export type FormErrors = Record<string, string>;

export const REQUIRED_FIELDS = [
    'first_name_1',
    'last_name_1',
    'birthday_1',
    'address_1',
    'city',
    'state',
    'zip',
    'phone',
];

const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;

const todayISO = (): string => {
    const d = new Date();
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
};

// Validates raw form values (name -> string) and returns a map of field name -> error message.
export const validateAddressForm = (values: Record<string, string>): FormErrors => {
    const errors: FormErrors = {};
    const get = (name: string) => (values[name] ?? '').trim();

    REQUIRED_FIELDS.forEach((name) => {
        if (!get(name)) errors[name] = FORM_ERROR_REQUIRED;
    });

    // Person two is optional, but a name needs both parts
    const first2 = get('first_name_2');
    const last2 = get('last_name_2');
    if (first2 && !last2) errors.last_name_2 = FORM_ERROR_NAME_PAIR;
    if (last2 && !first2) errors.first_name_2 = FORM_ERROR_NAME_PAIR;

    const today = todayISO();
    if (!errors.birthday_1 && get('birthday_1') > today) errors.birthday_1 = FORM_ERROR_BIRTHDAY;
    if (get('birthday_2') > today) errors.birthday_2 = FORM_ERROR_BIRTHDAY;

    if (!errors.zip && !ZIP_PATTERN.test(get('zip'))) errors.zip = FORM_ERROR_ZIP;

    if (!errors.phone) {
        const digits = get('phone').replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 15) errors.phone = FORM_ERROR_PHONE;
    }

    return errors;
};
