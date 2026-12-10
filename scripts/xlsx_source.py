"""Minimal, read-only XLSX source reader for the economic snapshot importer.

No formula evaluation: formula text and the workbook's saved cache are exposed
separately. It never changes a workbook or substitutes missing formula caches.
"""
from pathlib import PurePosixPath
from types import SimpleNamespace
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import re

NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def column_number(address):
    result = 0
    for letter in re.match(r"[A-Z]+", address)[0]:
        result = result * 26 + ord(letter) - 64
    return result


class Sheet:
    def __init__(self, title, xml, strings, data_only):
        self.title = title
        self.cells = {}
        root = ET.fromstring(xml)
        dimension = root.find("s:dimension", NS)
        end = dimension.get("ref", "A1").split(":")[-1] if dimension is not None else "A1"
        self.width, self.height = column_number(end), int(re.search(r"\d+", end)[0])
        for cell in root.findall("s:sheetData/s:row/s:c", NS):
            address, kind = cell.get("r"), cell.get("t", "n")
            formula, raw = cell.find("s:f", NS), cell.find("s:v", NS)
            value = raw.text if raw is not None else None
            if formula is not None and not data_only:
                value, kind = "=" + (formula.text or ""), "f"
            elif kind == "s" and value is not None:
                value = strings[int(value)]
            elif kind == "inlineStr":
                value = "".join(cell.find("s:is", NS).itertext())
            elif kind == "b" and value is not None:
                value = value == "1"
            elif kind == "n" and value is not None:
                value = float(value)
                if value.is_integer():
                    value = int(value)
            row, col = int(re.search(r"\d+", address)[0]), column_number(address)
            self.width, self.height = max(self.width, col), max(self.height, row)
            self.cells[row, col] = SimpleNamespace(value=value, data_type=kind)

    def cell(self, row, column):
        return self.cells.get((row, column), SimpleNamespace(value=None, data_type="n"))

    def __iter__(self):
        return (tuple(self.cell(row, col) for col in range(1, self.width + 1)) for row in range(1, self.height + 1))

    @property
    def values(self):
        return (tuple(cell.value for cell in row) for row in self)


class Book:
    def __init__(self, sheets):
        self.worksheets = sheets
        self.sheetnames = [sheet.title for sheet in sheets]
        self.active = sheets[0]

    def __getitem__(self, title):
        return self.worksheets[self.sheetnames.index(title)]


def load_workbook(path, data_only=False):
    with ZipFile(path) as archive:
        strings = []
        if "xl/sharedStrings.xml" in archive.namelist():
            strings = ["".join(item.itertext()) for item in ET.fromstring(archive.read("xl/sharedStrings.xml")).findall("s:si", NS)]
        relations = {item.get("Id"): item.get("Target") for item in ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))}
        sheets = []
        for item in ET.fromstring(archive.read("xl/workbook.xml")).findall("s:sheets/s:sheet", NS):
            target = relations[item.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")]
            name = target.lstrip("/") if target.startswith("/") else str(PurePosixPath("xl") / target)
            sheets.append(Sheet(item.get("name"), archive.read(name), strings, data_only))
        return Book(sheets)
