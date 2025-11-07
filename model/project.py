import json
import os

def get_data(fold):
    data = unite_files(fold)
    return data
    
def unite_files(fold): # if there are multiple files, unite them and return a unique list containing all data
    merged_data = []
    num_merged = 0
    for filename in os.listdir(fold):
        if filename.endswith(".json"):
            filepath = os.path.join(fold, filename)
            with open(filepath, 'r') as f:
                data = json.load(f)
                if isinstance(data, list):
                    merged_data.extend(data)
                    num_merged += 1
    return merged_data

def most_streamed_songs(data): # efficient way (time complexity = n)
    titles = {}
    for element in data:
        name = element.get("master_metadata_track_name")
        if name and element["ms_played"] > 29999:   # a song is counted only if played for at least 30 seconds
            titles[name] = titles.get(name, 0) + 1  # if name is not in titles, return the default value 0 in .get
    if titles:
        global sorted_title_songs
        sorted_title_songs = sorted(titles.items(), key=lambda x: x[1], reverse=True)
    
def song_detail(name, data):   # prints details of song
    msplayed = 0
    author = ""
    album = ""
    skipped = 0
    shuffle = 0
    for element in data:
        if element["master_metadata_track_name"] == name:
            author = element["master_metadata_album_artist_name"]
            album = element["master_metadata_album_album_name"]
            msplayed += element["ms_played"]
            if element["skipped"]:
                skipped += 1
            if element["shuffle"]:
                shuffle += 1
    mins_played = (msplayed / 1000) // 60
    details = [mins_played, author, album, skipped, shuffle]
    return details

def song_details(titles, data):
    details = []
    for i in range(5):
        details.append(song_detail(titles[i][0], data))

def most_streamed_albums(data):      # finds top 5 streamed albums
    titles = {}
    for element in data:
        name = element.get("master_metadata_album_album_name")
        if name and element["ms_played"] > 29999:   # a song is counted only if played for at least 30 seconds
            titles[name] = titles.get(name, 0) + 1  # if name is not in titles, return the default value 0 in .get
    if titles:
        sorted_titles = sorted(titles.items(), key=lambda x: x[1], reverse=True)

def album_details(name, data):    # prints details of album (listening time, author name)
    msplayed = 0
    author = ""
    for element in data:
        if element["master_metadata_album_album_name"] == name:
            author = element["master_metadata_album_artist_name"]
            msplayed += element["ms_played"]
    mins_played = (msplayed / 1000) // 60
    return author, mins_played

def most_streamed_author(data):   # finds top 5 streamed authors
    authors = {}
    for element in data:
        name = element.get("master_metadata_album_artist_name")
        if name and element["ms_played"] > 29999:
            authors[name] = authors.get(name, 0) + 1 # if name is not in authors, return the default value 0 in .get
    if authors:
        sorted_titles = sorted(authors.items(), key=lambda x: x[1], reverse=True)

def author_details(name, data):         # prints details of author (listening time)
    msplayed = 0
    for element in data:
        if element["master_metadata_album_artist_name"] == name:
            msplayed += element["ms_played"]
    mins_played = (msplayed / 1000) // 60
    return mins_played



# def delete_files(fold):               # deletes "ReadMeFirst_ExtendedStreamingHistory.pdf", probably useless function
#     for filename in os.listdir(fold):
#         if filename == "ReadMeFirst_ExtendedStreamingHistory.pdf":
#             filepath = os.path.join(fold, filename)
#             os.remove(filepath)



# def most_streamed_song(data):                # non efficient way (time complexity = n^2)
#     seen = set()
#     dict = {}
#     for element in data:
#         title = element.get("master_metadata_track_name")
#         if title not in seen:
#             seen.add(title)
#             count = 0
#             for element2 in data:
#                 if element2.get("master_metadata_track_name") == title:
#                     count += 1
#             dict[title] = count
#     if dict:
#         most_streamed = max(dict, key=dict.get)
#         details = song_details(most_streamed, data)
#         print(most_streamed, details)
#     else:
#         return None

def run():
    most_streamed_songs(get_data("Spotify Extended Streaming History"))
    song_details(sorted_title_songs, get_data("Spotify Extended Streaming History"))