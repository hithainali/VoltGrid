# VoltGrid

VoltGrid is an electric fleet and warehouse operations management platform designed to improve operational visibility, resource allocation, and decision-making.

## Problem Statement

Electric fleet and warehouse operations involve multiple moving parts, including vehicle availability, battery health, inventory, picking tasks, and order fulfilment. Managing these activities independently can lead to inefficient resource allocation and operational delays.

VoltGrid aims to bring these operations into one intelligent platform.

## Core Features

- Electric vehicle and fleet management
- Battery health and vehicle availability monitoring
- Warehouse inventory and order management
- Picking task assignment and tracking
- AI-powered operations assistant
- Voice-based warehouse interaction
- Operational analytics and maintenance tracking

## Technology Stack

| Component | Technology |
|---|---|
| Web frontend | React, JavaScript |
| Backend | Java, Spring Boot |
| Database | PostgreSQL |
| AI integration | Google Gemini API |
| Android application | React Native, Expo |
| Testing | JUnit, Mockito |
| Version control | Git, GitHub |

## Architecture

VoltGrid will initially use a modular monolith architecture, with a Spring Boot backend connecting the web dashboard, Android application, database, and AI assistant.

## Project Structure

```text
VoltGrid/
├── backend/
├── frontend/
├── mobile/
├── docs/
└── README.md