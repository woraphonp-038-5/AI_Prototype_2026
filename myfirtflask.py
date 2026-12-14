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
