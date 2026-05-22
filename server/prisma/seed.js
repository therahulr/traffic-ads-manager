'use strict';

const { PrismaClient } = require('@prisma/client');
const { formatDate } = require('../src/utils/dateUtils');

const prisma = new PrismaClient();

/**
 * Seeds the database with sample ad campaigns and analytics snapshots
 * so the dashboard renders meaningful data without a live GA4 connection.
 */
async function main() {
  console.log('Seeding database...');

  // ---- Ad Campaigns -----------------------------------------------
  await prisma.adCampaign.deleteMany();
  await prisma.adCampaign.createMany({
    data: [
      {
        name: 'Summer Sale 2025',
        source: 'google',
        medium: 'cpc',
        clicks: 14230,
        impressions: 182400,
        conversions: 856,
        cost: 4200.0,
        revenue: 18340.0,
        status: 'ended',
        startDate: new Date('2025-06-01'),
        endDate: new Date('2025-08-31'),
      },
      {
        name: 'Brand Awareness Q1',
        source: 'facebook',
        medium: 'display',
        clicks: 8760,
        impressions: 340200,
        conversions: 423,
        cost: 2800.0,
        revenue: 7650.0,
        status: 'paused',
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-03-31'),
      },
      {
        name: 'Product Launch May',
        source: 'google',
        medium: 'cpc',
        clicks: 5320,
        impressions: 64100,
        conversions: 310,
        cost: 1950.0,
        revenue: 9200.0,
        status: 'active',
        startDate: new Date('2026-05-01'),
      },
      {
        name: 'Retargeting Spring',
        source: 'instagram',
        medium: 'cpc',
        clicks: 3100,
        impressions: 41000,
        conversions: 198,
        cost: 980.0,
        revenue: 4100.0,
        status: 'active',
        startDate: new Date('2026-04-15'),
      },
    ],
  });

  // ---- Analytics Snapshots (last 30 days) -------------------------
  await prisma.analyticsSnapshot.deleteMany();

  const snapshots = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const baseUsers = 3200 + Math.floor(Math.random() * 1800);
    snapshots.push({
      date: new Date(d.toISOString().split('T')[0]),
      totalUsers: baseUsers,
      newUsers: Math.floor(baseUsers * 0.6),
      sessions: Math.floor(baseUsers * 1.35),
      pageViews: Math.floor(baseUsers * 3.2),
      bounceRate: 38 + Math.random() * 22,
      avgDuration: 90 + Math.random() * 120,
      topPages: JSON.stringify([
        { page: '/home', views: Math.floor(baseUsers * 0.8) },
        { page: '/pricing', views: Math.floor(baseUsers * 0.4) },
        { page: '/blog', views: Math.floor(baseUsers * 0.3) },
        { page: '/about', views: Math.floor(baseUsers * 0.15) },
        { page: '/contact', views: Math.floor(baseUsers * 0.1) },
      ]),
      topSources: JSON.stringify([
        { source: 'google', sessions: Math.floor(baseUsers * 0.5) },
        { source: 'direct', sessions: Math.floor(baseUsers * 0.2) },
        { source: 'facebook', sessions: Math.floor(baseUsers * 0.15) },
        { source: 'twitter', sessions: Math.floor(baseUsers * 0.08) },
        { source: 'email', sessions: Math.floor(baseUsers * 0.07) },
      ]),
    });
  }
  await prisma.analyticsSnapshot.createMany({ data: snapshots });

  // ---- Traffic Logs -----------------------------------------------
  await prisma.trafficLog.deleteMany();

  const pages = ['/home', '/pricing', '/blog', '/about', '/docs', '/signup'];
  const sources = ['google', 'direct', 'facebook', 'twitter'];
  const trafficLogs = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    for (const page of pages) {
      for (const source of sources) {
        const sessions = 20 + Math.floor(Math.random() * 200);
        trafficLogs.push({
          page,
          source,
          medium: source === 'direct' ? 'none' : source === 'google' ? 'organic' : 'social',
          sessions,
          pageViews: Math.floor(sessions * 2.5),
          bounceRate: 30 + Math.random() * 40,
          avgDuration: 60 + Math.random() * 180,
          date: new Date(d.toISOString().split('T')[0]),
        });
      }
    }
  }
  await prisma.trafficLog.createMany({ data: trafficLogs });

  // ---- System Logs ------------------------------------------------
  await prisma.systemLog.deleteMany();
  await prisma.systemLog.createMany({
    data: [
      { level: 'info', category: 'api_sync', message: 'GA4 daily snapshot completed successfully', metadata: JSON.stringify({ rows: 1 }) },
      { level: 'info', category: 'user_activity', message: 'User viewed Analytics page', metadata: JSON.stringify({ path: '/analytics' }) },
      { level: 'warn', category: 'api_sync', message: 'GA4 API quota at 80% for today', metadata: JSON.stringify({}) },
      { level: 'error', category: 'system_error', message: 'Failed to connect to GA4: credentials invalid', metadata: JSON.stringify({ retries: 3 }) },
      { level: 'info', category: 'user_activity', message: 'New ad campaign created', metadata: JSON.stringify({ campaignId: 3 }) },
      { level: 'info', category: 'api_sync', message: 'Snapshot job scheduled for 00:00 UTC', metadata: JSON.stringify({}) },
    ],
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
