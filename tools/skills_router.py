#!/usr/bin/env python3
"""Entry point for scheduled runs: python3 tools/skills_router.py <channel> <stage> (see skills/token-budget-manager)."""
import os, runpy, sys
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "skills", "token-budget-manager", "scripts", "route.py"), run_name="__main__")
