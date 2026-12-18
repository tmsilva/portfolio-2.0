"use client";

import React from "react";

import type { CarouselItem } from "@/components/ui/connected-carousel";

import { CalendlyCarousel } from "@/components/ui/connected-carousel";

const PROJECTS_DATA: CarouselItem[] = [
  {
    id: "petpass",
    stat: "PetPass",
    quote:
      "Plataforma inteligente para gerenciamento da saúde pet, com passaporte sanitário digital, vacinas, consultas, documentos e histórico.",
    author: "React · TypeScript · Tailwind",
    role: "Plataforma Web · Saúde Pet",
    defaultImage: "/imgs/petpass.png",
    selectedImage: "/imgs/petpass.png",
    alt: "Projeto PetPass",
  },
  {
    id: "nova-arq",
    stat: "Nova Arq.",
    quote:
      "Site institucional moderno para escritório de arquitetura, destacando o portfólio de obras, identidade visual sofisticada, serviços e contato.",
    author: "React · TypeScript · Tailwind",
    role: "Site Institucional · Arquitetura",
    defaultImage: "/imgs/novaarq.jpg",
    selectedImage: "/imgs/novaarq.jpg",
    alt: "Projeto Nova Arq.",
  },
  {
    id: "aurora",
    stat: "Aurora",
    quote:
      "Landing page conceitual de cafés especiais com estética editorial, vitrine filtrável de lotes e guia interativo de extração desenvolvido com foco em UI/UX e front-end.",
    author: "React · TypeScript · Tailwind",
    role: "Landing Page · Cafés Especiais",
    defaultImage: "/imgs/aurora.jpg",
    selectedImage: "/imgs/aurora.jpg",
    alt: "Projeto Aurora",
  },
  {
    id: "lumea-estetica",
    stat: "Lumea Estética",
    quote:
      "Site institucional para clínica de estética avançada, apresentando tratamentos personalizados, tecnologias de ponta, estrutura da clínica e agendamento.",
    author: "HTML · CSS · JavaScript",
    role: "Site Institucional · Estética Avançada",
    defaultImage: "/imgs/lumea.jpg",
    selectedImage: "/imgs/lumea.jpg",
    alt: "Projeto Lumea Estética",
  },
];

export default function CarouselDemo() {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-8 bg-gradient-to-br from-indigo-100/40 via-background to-orange-100/40 dark:from-background dark:via-background dark:to-background">
      <CalendlyCarousel
        items={PROJECTS_DATA}
        autoPlayInterval={6000}
        pauseOnHover={true}
      />
    </main>
  );
}
