<<<<<<< HEAD
import time
import argparse

def parse_input():
    parser = argparse.ArgumentParser()

    parser.add_argument(
        '--round',
        type=int,
        required=True,
        help='number of round for the program to run'
    )
=======
from flask import Flask,  flash, redirect, request, render_template, make_response, url_for
import json
import sys 
#import pandas as pd

app = Flask(__name__)

@app.route("/")  #บอกว่าเรียกใช้ web ไหน
def helloworld():
    return "Hello, World! Woraphon"

@app.route("/aiprototype")  
def helloKKU():
    return """<h1>AI Prototype</h1> <h2>Department of Statistics, Khon Kaen University</h2>"""


if __name__ == "__main__":   # run code 
    app.run(host='0.0.0.0',debug=True,port=5002)#host='localhost' = run on internet ,port=5001
>>>>>>> 4a6ec5f (mfflask)
