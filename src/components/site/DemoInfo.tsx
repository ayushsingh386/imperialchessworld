import React from 'react';
import { Reveal } from './Reveal';
import { Laptop, Brain, Wifi } from 'lucide-react';

export const DemoInfo = () => {
  return (
    <section className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-black leading-tight uppercase tracking-tight">
            All you need for <br />
            <span className="text-brand-coral">FREE Chess Demo Class</span> is
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Reveal delay={100}>
            <div className="glass-3d rounded-[2.5rem] p-10 flex flex-col items-center text-center h-full">
              <div className="w-20 h-20 rounded-3xl bg-brand-coral/10 flex items-center justify-center text-brand-coral mb-8">
                <Laptop className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-black mb-4 uppercase tracking-tight">A Device</h3>
              <p className="text-sm text-muted-foreground font-medium">
                Laptop | Desktop | Tablet | Smart Phone
              </p>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="glass-3d rounded-[2.5rem] p-10 flex flex-col items-center text-center h-full">
              <div className="w-20 h-20 rounded-3xl bg-brand-coral/10 flex items-center justify-center text-brand-coral mb-8">
                <Brain className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-black mb-4 uppercase tracking-tight">Willingness</h3>
              <p className="text-sm text-muted-foreground font-medium">
                Willingness to learn & play chess
              </p>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div className="glass-3d rounded-[2.5rem] p-10 flex flex-col items-center text-center h-full">
              <div className="w-20 h-20 rounded-3xl bg-brand-coral/10 flex items-center justify-center text-brand-coral mb-8">
                <Wifi className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-black mb-4 uppercase tracking-tight">Connection</h3>
              <p className="text-sm text-muted-foreground font-medium">
                Good internet connection
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
