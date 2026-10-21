export type SearchUserParams = {
    userIds?: string[];
    phones?: string[];
    login?: string;
    take?: number;
    skip?: number;
};

export type CheckExistUserParams = {
    phone: string;
    login:string;
}

export enum TransactionType {
  WITHDRAWL = 'WITHDRAWL',
  DEPOSIT = 'DEPOSIT',
}

export type ChangeBalanceParams = {
  userId: string;
  balance: string;
};