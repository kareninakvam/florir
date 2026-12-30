<?php
declare(strict_types=1);

function validDate(mixed $value): bool {
    return is_string($value) && preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D',$value,$m)
        && checkdate((int)$m[2],(int)$m[3],(int)$m[1]);
}

function validPlanner(mixed $data): bool {
    if (!is_object($data)) return false;
    if (property_exists($data, 'water')) {
        if (!is_array($data->water)) return false;
        $dates = [];
        foreach ($data->water as $entry) {
            if (!validDate($entry->date ?? null) || isset($dates[$entry->date])
                || !is_int($entry->count ?? null) || $entry->count < 0) return false;
            $dates[$entry->date] = true;
        }
    }
    $ids = [];
    foreach (['tasks','habits','notes'] as $type) {
        $list = $data->$type ?? null;
        if (!is_array($list)) return false;
        foreach ($list as $item) {
            $id = $item->id ?? null;
            $text = $item->text ?? null;
            if (!is_string($id) || !$id || isset($ids[$id]) || !is_string($text)
                || trim($text)==='' || mb_strlen($text)>($type==='notes'?5000:120)) return false;
            $ids[$id] = true;
            if ($type==='habits') {
                if (!is_array($item->days ?? null)) return false;
                foreach ($item->days as $day) if (!validDate($day)) return false;
            } elseif (!validDate($item->date ?? null)) return false;
            if ($type==='tasks' && (!is_bool($item->done ?? null) || !is_bool($item->star ?? null)
                || !is_string($item->time ?? null) || !preg_match('/^(?:([01]\d|2[0-3]):[0-5]\d)?$/D',$item->time))) return false;
        }
    }
    return true;
}
