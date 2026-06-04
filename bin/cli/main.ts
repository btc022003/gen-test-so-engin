#!/usr/bin/env bun
import { createProgram } from "../../src/commands";

const program = createProgram();
program.parse(process.argv);
