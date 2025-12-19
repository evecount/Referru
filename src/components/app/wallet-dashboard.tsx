'use client';

import { useState } from 'react';
import { doc, collection, query, where, orderBy } from 'firebase/firestore';
import { Loader2, DollarSign, Hourglass, Landmark, Download } from 'lucide-react';
import { format } from 'date-fns';

import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Wallet, Transaction } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface WalletDashboardProps {
  userId: string;
}

export function WalletDashboard({ userId }: WalletDashboardProps) {
  const firestore = useFirestore();
  const walletRef = useMemoFirebase(() => doc(firestore, 'wallets', userId), [firestore, userId]);
  
  const transactionsQuery = useMemoFirebase(() => 
    query(
      collection(firestore, 'transactions'),
      where('payeeId', '==', userId),
      orderBy('timestamp', 'desc')
    ), [firestore, userId]
  );
  
  const { data: wallet, isLoading: isLoadingWallet } = useDoc<Wallet>(walletRef);
  const { data: transactions, isLoading: isLoadingTransactions } = useCollection<Transaction>(transactionsQuery);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-SG', {
      style: 'currency',
      currency: 'SGD',
    }).format(amount);
  };
  
  const getTransactionDescription = (tx: Transaction) => {
    switch (tx.type) {
      case 'lead_fee':
        return `Lead Fee - Claimed`;
      case 'sale_commission':
        return 'Sale Commission - Closed';
      case 'payout':
        return 'Withdrawal';
      case 'dividend_bonus':
        return 'Loyalty Dividend';
      default:
        return 'Transaction';
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>My Wallet</CardTitle>
        <CardDescription>Track your earnings, manage your balance, and request withdrawals.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {isLoadingWallet ? (
          <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-green-500/10 border-green-500">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-800">Available to Withdraw</CardTitle>
                <DollarSign className="h-4 w-4 text-green-700" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-800">
                  {formatCurrency(wallet?.availableBalance ?? 0)}
                </div>
                <p className="text-xs text-green-700">Cleared funds from successful sales and appointments.</p>
              </CardContent>
            </Card>
            <Card className="bg-yellow-500/10 border-yellow-500">
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-yellow-800">Pending Balance</CardTitle>
                <Hourglass className="h-4 w-4 text-yellow-700" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-800">
                   {formatCurrency(wallet?.pendingBalance ?? 0)}
                </div>
                 <p className="text-xs text-yellow-700">Funds from claimed leads, pending confirmation.</p>
              </CardContent>
            </Card>
          </div>
        )}
        
        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-4">Request Withdrawal</h3>
           <div className="grid gap-4 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">PayNow</CardTitle>
                    <CardDescription className="text-xs">Fastest option for SG users.</CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button variant="outline" disabled>Connect PayNow</Button>
                </CardFooter>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="text-base">Bank Transfer</CardTitle>
                     <CardDescription className="text-xs">Transfer to your local bank account.</CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button variant="outline" disabled>
                        <Landmark className="mr-2" />
                        Add Bank Account
                    </Button>
                </CardFooter>
            </Card>
           </div>
           <Button className="mt-4 w-full md:w-auto" disabled={(wallet?.availableBalance ?? 0) < 20}>
                <Download className="mr-2"/>
                Withdraw Now
           </Button>
            <p className="text-xs text-muted-foreground mt-2">Minimum withdrawal amount is S$20.00.</p>
        </div>
        
        <Separator />

        <div>
            <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoadingTransactions ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    <Loader2 className="animate-spin text-primary mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : transactions && transactions.length > 0 ? (
                           transactions.map(tx => (
                            <TableRow key={tx.id}>
                                <TableCell className="text-muted-foreground">
                                    {tx.timestamp ? format(new Date(tx.timestamp.seconds * 1000), 'd MMM yyyy') : 'N/A'}
                                </TableCell>
                                <TableCell className="font-medium">{getTransactionDescription(tx)}</TableCell>
                                <TableCell>
                                    <Badge 
                                        variant={
                                            tx.status === 'cleared' ? 'default' : 
                                            tx.status === 'pending' ? 'secondary' : 'destructive'
                                        }
                                        className={
                                            tx.status === 'cleared' ? 'bg-green-600 hover:bg-green-700' : ''
                                        }
                                    >
                                        {tx.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className={`text-right font-semibold ${tx.type === 'payout' ? 'text-destructive' : 'text-green-600'}`}>
                                    {tx.type === 'payout' ? '-' : '+'}
                                    {formatCurrency(tx.amount)}
                                </TableCell>
                            </TableRow>
                           ))
                        ) : (
                             <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                    No transactions yet.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>

      </CardContent>
    </Card>
  );
}
