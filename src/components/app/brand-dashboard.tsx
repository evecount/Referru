'use client';

import { DollarSign, Percent, Target, Users } from 'lucide-react';
import type { UserProfile } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface BrandDashboardProps {
    userProfile: UserProfile;
}

// Placeholder data for demonstration
const analyticsData = {
  totalSpend: 1250,
  cac: 250,
  avgLeadScore: 92,
};

const salesTeamData = [
  { name: 'John Doe', leadsClaimed: 25, appointmentRate: 80, closingRate: 20 },
  { name: 'Jane Smith', leadsClaimed: 30, appointmentRate: 90, closingRate: 33 },
  { name: 'Alex Johnson', leadsClaimed: 18, appointmentRate: 72, closingRate: 11 },
];

export function BrandDashboard({ userProfile }: BrandDashboardProps) {
  return (
    <div>
      <h1 className="text-3xl font-bold font-headline mb-2">Brand Dashboard</h1>
      <p className="text-muted-foreground mb-8">Your ROI Command Center for the Referru Network.</p>

      {/* Analytics Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referru Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analyticsData.totalSpend.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Sum of all lead fees & commissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Acquisition Cost</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analyticsData.cac.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Your effective cost per sale via Referru</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vetting Advantage</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.avgLeadScore}%</div>
            <p className="text-xs text-muted-foreground">Average lead quiz score from partners</p>
          </CardContent>
        </Card>
      </div>

      {/* Sales Team Performance Section */}
       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users /> Sales Team Performance</CardTitle>
            <CardDescription>Monitor your team's effectiveness with Referru leads.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Salesperson</TableHead>
                        <TableHead className="text-center">Leads Claimed</TableHead>
                        <TableHead className="text-center">Appointment Rate</TableHead>
                        <TableHead className="text-right">Closing Rate</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {salesTeamData.map((person) => (
                        <TableRow key={person.name}>
                            <TableCell className="font-medium">{person.name}</TableCell>
                            <TableCell className="text-center">{person.leadsClaimed}</TableCell>
                            <TableCell className="text-center">{person.appointmentRate}%</TableCell>
                            <TableCell className="text-right">
                                <Badge variant={person.closingRate > 25 ? "default" : "secondary"}>
                                    {person.closingRate}%
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
       </Card>
    </div>
  );
}
