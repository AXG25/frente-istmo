"""Uso: python genera.py  (requiere: pip install bpy numpy). Escribe public/arte.js"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import prepara, guarda_js
import unidades, transportes, mundo, lugares
prepara(); unidades.todas(); transportes.todas(); mundo.todo(); lugares.todo()
guarda_js(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'arte.js'))
