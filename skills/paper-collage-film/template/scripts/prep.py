"""Starter prep: change the sources, keep the calls. python scripts/prep.py"""
import sys;sys.path.insert(0,'scripts')
from collage import *
base()
tear_set('raw/hero.jpg','raw/hero_mask.png')          # prints the width for HERO_W in web/film.js
panel('raw/hero.jpg','hero_panel')
word('1922','y');word('GONE','w')
sheet()
