"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { User, Star, Package, ArrowRight } from "lucide-react";

interface Member {
  id: string;
  name: string;
  operativeName?: string | null;
  createdAt: Date;
  orders: any[];
}

interface Props {
  members: Member[];
}

function computeTier(orders: any[]) {
  const completed = orders.filter(o => ["PAID", "SHIPPED", "COMPLETED"].includes(o.status));
  const spend = completed.reduce((s, o) => s + (o.total || 0), 0);
  const count = completed.length;
  if (count >= 10 || spend >= 800) return "DIRECTOR";
  if (count >= 3 || spend >= 150) return "OPERATIVE";
  if (count >= 1) return "AGENT";
  return "RECRUIT";
}

// How the stored tiers are shown
const TIER_NAMES: Record<string, string> = { RECRUIT: "New", AGENT: "Regular", OPERATIVE: "Collector", DIRECTOR: "Curator" };

export function MembersList({ members }: Props) {
  if (members.length === 0) return <p className="text-center">Nobody has shared their shelf yet.</p>;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {members.map((member, i) => {
        const tier = computeTier(member.orders);
        const memberId = `V6-M-${member.id.replace(/-/g, "").substring(0, 8).toUpperCase()}`;
        const deploymentCount = member.orders.filter(o => ["PAID", "SHIPPED", "COMPLETED"].includes(o.status)).length;

        return (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
            className="group relative"
          >
            <Link href={`/members/${member.id}`}>
              <div className="bg-foreground/[0.02] border border-foreground/10 rounded p-6 md:p-8 hover:bg-foreground/[0.04] hover:border-v6-accent/30 transition-all relative overflow-hidden h-full flex flex-col justify-between">

                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 rounded bg-foreground/5 flex items-center justify-center border border-foreground/10 group-hover:border-v6-accent/30 transition-colors">
                      <User size={20} className="opacity-85 group-hover:opacity-100 group-hover:text-v6-accent transition-all" />
                    </div>
                    <span className={`text-sm font-bold px-3 py-1 rounded border border-foreground/30`}>
                      {TIER_NAMES[tier]}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-2xl md:text-3xl leading-tight group-hover:text-v6-accent transition-colors">
                      {member.operativeName || member.name}
                    </h3>
                    <p className="text-sm opacity-85">{memberId}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-foreground/5">
                    <div className="space-y-0.5">
                      <span className="text-sm font-bold opacity-85 block">Orders</span>
                      <div className="flex items-center gap-2">
                        <Package size={10} className="opacity-85" />
                        <span className="text-sm font-bold">{deploymentCount}</span>
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-sm font-bold opacity-85 block">Joined</span>
                      <div className="flex items-center gap-2">
                        <Star size={10} className="opacity-85" />
                        <span className="text-sm font-bold">
                          {new Date(member.createdAt).getFullYear()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex items-center gap-2 text-sm font-bold text-foreground/85 group-hover:text-v6-accent transition-colors">
                  <span>See profile</span>
                  <ArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
