export const APP_NAME = 'Jerrod Sessler'
export const SERVER_URL = 'http://164.92.68.247:4000/';
export const BASE_URL = 'http://164.92.68.247:4000/api/';
export const PAYMENT_URL = 'https://secure.winred.com/sessler-victory-fund/donate-js4c';
export const API_KEY = 'b67c97d690a4ab5882fbdb055c9f9384fb849eb21a4c94e5167eff48950f5e7e';
export const DARK_THEME = 'dark';
export const LIGHT_THEME = 'light';

//Asnyc storage keys
export const APP_THEME : string = '@storage.APP_THEME';
export const SHOW_TABS : string = '@storage.SHOW_TABS';
export const APP_LANGUAGE : string = '@storage.APP_LANGUAGE';
export const INTIAL_ASKED_PERMISSION : string = '@storage.INTIAL_ASKED_PERMISSION';
export const TOKEN : string = '@storage.TOKEN';

export const API_ENGPOINTS = {
    AUTH : {
        LOGIN : 'auth/login',
        SIGN_UP : 'auth/signup',
        PROFILE : '/profile',
        CHANGE_PASSWORD : 'profile/changepassword',
        FORGET_PASSWORD : 'profile/forgetpassword',
        SOCIAL : 'profile/social',
        JERROD_DETAILS : 'profile/jerrod',
        REQUEST_FOR_EDITOR : 'profile/requestforeditor',
        VERIFY_REQUEST : 'profile/verifyrequest',
        VERIFY_MOBILE : 'auth/signup/verify'
    },
    NEWS : {
        CREATE : 'news/create',
        BASE : 'news/',
        ORDER : 'news/seqno'
    },
    EVENT : {
        CREATE : 'event/create',
        BASE : 'event/',
        PIN_EVENT : 'pinevent/'
    },
    NOTIFICATION : {
        CREATE : 'notification/create',
        BASE : 'notification/'
    },
    STANCE : {
        CREATE : 'stance/create',
        BASE : 'stance/',
        ORDER : 'stance/seqno'
    },
    CATEGORY : {
        CREATE : 'category/create',
        BASE : 'category/'
    },
    QUESTION : {
        CREATE : 'question/create',
        BASE : 'question/'
    },
    ANSWER : {
        CREATE : 'answer/create',
        BASE : 'answer/',
    },
    ENDORSEMENT : {
        CREATE  : 'endorsement/create',
        BASE  : 'endorsement/',
    },
    IMAGES : {
        UPLOAD_IMAGE : 'images/create',
        BASE : 'images/'
    },
    USERS : {
        GET_USERS : 'user'
    },
    PAYMENTS : {
        BASE : 'paymentmethod/',
        CREATE : 'paymentmethod/create'
    }
}