from PIL import Image
import os

def remove_background(img, target_color=None, tolerance=30):
    img = img.convert("RGBA")
    datas = img.getdata()
    
    if target_color is None:
        target_color = datas[0]
        
    new_data = []
    for item in datas:
        is_background = True
        for i in range(3): # RGB
            if abs(item[i] - target_color[i]) > tolerance:
                is_background = False
                break
        
        if is_background:
            new_data.append((255, 255, 255, 0))
        else:
            new_data.append(item)
            
    img.putdata(new_data)
    return img

def trim_and_pad(img, padding_percent=0.05):
    bbox = img.getbbox()
    if not bbox:
        return img
    
    img = img.crop(bbox)
    
    w, h = img.size
    max_dim = max(w, h)
    padding = int(max_dim * padding_percent)
    
    new_size = max_dim + (padding * 2)
    new_img = Image.new("RGBA", (new_size, new_size), (0, 0, 0, 0))
    
    offset = ((new_size - w) // 2, (new_size - h) // 2)
    new_img.paste(img, offset)
    
    return new_img

def resize_icons(source_path, output_dir, remove_bg=True, zoom_in=True):
    if not os.path.exists(source_path):
        print(f"Error: Source image {source_path} not found.")
        return

    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    sizes = [16, 32, 48, 128]
    
    try:
        with Image.open(source_path) as img:
            img = img.convert("RGBA")
            
            if remove_bg:
                print("Removing background...")
                img = remove_background(img)
            
            if zoom_in:
                print("Trimming transparent edges to maximize size...")
                img = trim_and_pad(img)
            
            width, height = img.size
            if width != height:
                size = min(width, height)
                left = (width - size) / 2
                top = (height - size) / 2
                right = (width + size) / 2
                bottom = (height + size) / 2
                img = img.crop((left, top, right, bottom))
            
            for size in sizes:
                resized_img = img.resize((size, size), Image.Resampling.LANCZOS)
                output_path = os.path.join(output_dir, f"icon{size}.png")
                resized_img.save(output_path, "PNG")
                print(f"Created: {output_path}")
                
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    source_image = "src/icons/icon128.png" 
    output_directory = "src/icons"
    
    if os.path.exists(source_image):
        resize_icons(source_image, output_directory)
    else:
        print(f"Please place your high-quality logo at {source_image} and run this script.")
        print("Or update the 'source_image' variable in this script.")
