'use client';

import {createContext,useContext} from 'react';
import type {BillingCurrency} from '@/lib/billing/plans';

const CurrencyContext=createContext<BillingCurrency>('thb');
export const BillingCurrencyProvider=CurrencyContext.Provider;
export function useBillingCurrency(){return useContext(CurrencyContext)}
